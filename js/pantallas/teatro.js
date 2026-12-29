// El teatro del laboratorio (plan 2.4): alguien viene, bebe, le pasa el gag y ella le pone nombre a la pocion.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const L = EP.labo = EP.labo || {};
  const el = EP.el;
  const C = () => EP.curso;
  const D = () => EP.datos.labo;
  const sonar = (n, o) => { if (EP.sonido) EP.sonido.toca(n, o); };

  let actual = null; // la funcion en marcha

  // ---------------------------------------------------------------- lo que aun no esta (regla y cuaderno, paquete 02)
  const leer = (t) => (L.leer ? L.leer(t) : 700 + 420 * String(t).trim().split(/\s+/).length);
  function nombreDe(q) {
    if (L.quien) return L.quien(q);
    const v = D().visitantes[q];
    return v.nombre || EP.datos.clientes[v.cliente].nombre;
  }
  const aromaDe = (id) => (L.aroma ? L.aroma(id) : D().aromas[id] || D().ingredientes[id].corto);

  function reparto(datos) {
    const banco = EP.banco && EP.banco.pide() && !(datos && datos.con);
    const pide = (k) => (datos && datos[k] !== undefined ? datos[k] : banco ? EP.params.get(k) : null);
    const lista = (v) => (typeof v === 'string' ? v.split(',').filter((x) => D().ingredientes[x]) : v || []);
    let con = lista(pide('con'));
    let final = pide('final');
    let nivel = +pide('nivel') || 0;
    if (!con.length) {
      if (final && L.ejemplo) con = L.ejemplo(final, nivel || undefined) || [];
      if (!con.length) con = ['guindilla', 'hielo', 'globo'];
    }
    const r = L.regla ? L.regla(con) : { final: 'pum', nivel: 2, regusto: null, aroma: null };
    final = final && D().finales[final] ? final : r.final;
    nivel = nivel || r.nivel || 2;
    let regusto = pide('regusto'), aroma = r.aroma;
    if (regusto) aroma = Object.keys(D().ingredientes).find((id) => D().ingredientes[id].fuerza === regusto) || null;
    else if (banco && EP.params.get('final')) { regusto = null; aroma = null; } else regusto = r.regusto;
    if (!aroma || !D().finales[regusto]) regusto = null;
    let quien = pide('quien');
    if (!D().visitantes[quien]) {
      if (L.elige) quien = L.elige(final, Math.random);
      else { const t = Object.keys(D().visitantes); quien = t[Math.floor(Math.random() * t.length)]; }
    }
    return { con, final, nivel, regusto, aroma, quien, repetir: !!(datos && datos.repetir), desde: pide('desde') };
  }

  // ---------------------------------------------------------------- la funcion
  function funcion(capa, datos) {
    const R = reparto(datos);
    const F = D().finales[R.final], T = D().textos;
    const g = EP.anim.grupo();
    const ritmo = EP.anim.velocidad;
    capa.classList.add('p-teatro');
    capa.append(el('div', { class: 'p-papel' }));
    C().tapada(capa);

    // el descubrimiento es suyo desde ahora, aunque se vaya a medias
    let nueva = false;
    if (!R.repetir && L.halla) nueva = L.halla(R.final, R.con, R.quien);

    const e = L.escenario(capa, { con: R.con, quien: R.quien, final: R.final, nivel: R.nivel, regusto: R.regusto, grupo: g });
    C().campana(capa);
    const a = e.actor;
    const def = L.gags[R.final];
    if (def && def.prepara) def.prepara(e);
    const { W, H, b, pie, techo, mx } = e;

    let fase = '';
    let jugada = null;
    const entraEn = (nombre) => { fase = L.fase = nombre; e.prisa(false); };
    const toca = (ev) => { if (fase !== 'panel' && !(ev.target.closest && ev.target.closest('button'))) e.prisa(true); };
    capa.addEventListener('pointerdown', toca);

    // ------------------------------------------------------------ el parche de abajo
    const ancho = Math.min(W - 16, 460), px = (W - ancho) / 2;
    let parche = null;
    function di(titulo, html) {
      const dentro = [];
      if (titulo) dentro.push(el('p', { class: 'tea-nombre', text: titulo }));
      dentro.push(el('p', { class: 'tea-dice', html }));
      if (!parche) {
        parche = EP.ui.parche({ ancho, alto: 84, costura: null, semilla: 23, contenido: dentro });
        parche.classList.add('tea-parche');
        Object.assign(parche.style, { left: px + 'px', top: (H - b - 92) + 'px' });
        capa.append(parche);
        g.pose(parche, { y: 30, op: 0 });
      } else parche.cont.replaceChildren(...dentro);
      return g.a(parche, { y: 0, op: 1 }, { ms: 260, curva: 'suave' });
    }
    const callaParche = () => (parche ? g.a(parche, { y: 30, op: 0 }, { ms: 240, curva: 'salida' }) : Promise.resolve());

    // ------------------------------------------------------------ 1. entra
    async function llega() {
      const tipo = D().visitantes[e.quien].entra, fuera = e.cx + 0.7 * e.tam;
      if (EP.reducido) {
        g.pose(a.sitio, { op: 0 });
        g.pose(a.sombra, { op: 0 });
        g.a(a.sombra, { op: 0.32 }, {});
        return g.a(a.sitio, { op: 1 }, {});
      }
      if (tipo === 'saltos') {
        g.pose(a.sitio, { x: -fuera });
        g.pose(a.sombra, { x: -fuera });
        for (let i = 0; i < 3; i++) {
          await a.salta(34 * e.u, { x: fuera / 3, ms: 260 });
          e.suena('toque', { tono: 0.7 + i * 0.1 });
          const p = a.ancla('pies');
          e.humo(p[0], p[1] - 4, { n: 3, tam: 16, abre: 30, sube: 6, ms: 360 });
        }
      } else if (tipo === 'desliza') {
        g.pose(a.sitio, { x: -fuera });
        g.pose(a.sombra, { x: -fuera });
        g.pose(a.cuerpo, { giro: -8 });
        e.suena('viento', { tono: 1.4, volumen: 0.6 });
        g.a(a.sombra, { x: 0 }, { ms: 1000, curva: 'pluma' });
        await g.a(a.sitio, { x: 0 }, { ms: 1000, curva: 'pluma' });
        await g.a(a.cuerpo, { giro: 0 }, { ms: 420, curva: 'gelatina' });
      } else if (tipo === 'vuela') {
        const alto = (pie - techo) * 0.55;
        g.pose(a.sitio, { x: -fuera, y: -alto });
        g.pose(a.sombra, { x: -fuera, esc: 0.4, op: 0.1 });
        e.suena('viento', { tono: 1.2, volumen: 0.6 });
        g.a(a.sombra, { x: 0, esc: 1, op: 0.32 }, { ms: 900, curva: 'vaiven' });
        g.fotogramas(a.vuelo, [{ giro: -9, en: 0.2 }, { giro: 8, en: 0.5 }, { giro: -5, en: 0.75 }, { giro: 0, en: 1 }], { ms: 1150 });
        await g.volar(a.sitio, { x: 0, y: 0 }, { ms: 900, alto: -46, curva: 'pluma' });
        await g.a(a.cuerpo, { escX: 1.08, escY: 0.92 }, { ms: 90, curva: 'entrada' });
        await g.a(a.cuerpo, { escX: 1, escY: 1 }, { ms: 260, curva: 'gelatina' });
      } else {
        const cabeza = a.ancla('copa'), largo = Math.max(10, cabeza[1] + 6 - techo);
        const hilo = el('div', { class: 'tea-hilo', style: { left: cabeza[0] - 1.3, top: techo, height: largo } });
        e.medio.insertBefore(hilo, a.sitio);
        g.pose(hilo, { escY: 0 });
        g.pose(a.sitio, { y: -largo });
        g.pose(a.sombra, { esc: 0.4, op: 0.1 });
        a.hilo(true, 0);
        e.suena('silbido', { tono: 0.8, volumen: 0.6 });
        g.a(a.sombra, { esc: 1, op: 0.32 }, { ms: 700, curva: 'vaiven' });
        g.a(hilo, { escY: 1 }, { ms: 700, curva: 'gelatina' });
        await g.a(a.sitio, { y: 0 }, { ms: 700, curva: 'gelatina' });
        a.hilo(false, 300);
        g.a(hilo, { op: 0 }, { ms: 300 }).then(() => hilo.remove());
      }
    }
    async function entra() {
      entraEn('entra');
      g.pose(a.sitio, { op: 0 });
      g.pose(a.sombra, { op: 0 });
      await e.espera(600);
      g.pose(a.sitio, { op: 1 });
      g.pose(a.sombra, { op: 0.32 });
      a.vivo(true);
      const saludo = e.espera(500).then(() => di(nombreDe(e.quien), EP.texto(D().visitantes[e.quien].saluda)));
      await llega();
      await saludo;
      await e.espera(700);
    }

    // ------------------------------------------------------------ 2. bebe
    function vaciaMatraz() {
      const p = e.matraz.vaciar();
      if (p && p.catch) p.catch(() => {});
    }
    async function bebe() {
      entraEn('bebe');
      a.mira(1, 0.3);
      await e.espera(200);
      if (EP.reducido) {
        vaciaMatraz();
        await e.palabra(T.bebe, { tam: 28, ms: 1400 });
        a.mira(0, 0);
        await callaParche();
        return;
      }
      const frasco = e.frasco, boca = a.ancla('boca');
      const ox = mx, oy = pie - 156 + 0.96 * 80;
      const giro = -110 * Math.PI / 180, dx = e.matraz.boca[0] - 32, dy = e.matraz.boca[1] - 0.96 * 80;
      const meta = { x: boca[0] - (dx * Math.cos(giro) - dy * Math.sin(giro)) - ox, y: boca[1] - (dx * Math.sin(giro) + dy * Math.cos(giro)) - oy, giro: -110 };
      e.delante.append(frasco);
      a.mira(0, 0.6, 500);
      e.suena('viento', { tono: 1.8, volumen: 0.5 });
      await e.volar(frasco, meta, { ms: 600, alto: 60 });
      a.cara('cerrado');
      e.palabra(T.bebe, { tam: 28, ms: 1150 });
      vaciaMatraz();
      for (const tono of [0.8, 0.9, 1]) {
        e.suena('gota', { tono });
        await e.a(a.cuerpo, { escX: 1.05, escY: 0.96 }, { ms: 165, curva: 'vaiven' });
        await e.a(a.cuerpo, { escX: 0.97, escY: 1.04 }, { ms: 165, curva: 'vaiven' });
      }
      a.cara(null);
      a.mira(0, 0);
      e.a(a.cuerpo, { escX: 1, escY: 1 }, { ms: 300, curva: 'gelatina' });
      await e.volar(frasco, { x: 0, y: 0, giro: 0 }, { ms: 400, alto: 50 });
      e.medio.insertBefore(frasco, e.medio.firstChild);
      await callaParche();
      a.cara('medio');
      await e.espera(300);
    }

    // ------------------------------------------------------------ 3. el gag
    async function vinetas() {
      for (const pinta of def.vinetas) {
        e.recoge();
        g.pose(e.mundo, { op: 0 });
        e.fija = true;
        pinta(e);
        e.fija = false;
        g.a(e.mundo, { op: 1 }, { ms: 150 });
        const texto = e.letras.textContent.trim();
        await e.espera(Math.max(1600, texto ? leer(texto) : 0));
      }
      e.recoge();
    }
    async function actua() {
      entraEn('gag');
      a.cara(null);
      a.vivo(false);
      try {
        if (!def) throw new Error('gag sin hacer: ' + R.final);
        if (EP.reducido) await vinetas(); else await def.actuar(e);
        L.sobras = e.sobras();
        e.recoge();
      } catch (err) {
        console.error(err);
        e.recoge();
        L.sobras = e.sobras();
        await a.alegria();
      }
    }

    // ------------------------------------------------------------ 4 y 5. la frase y el regusto
    async function cierra() {
      entraEn('cierra');
      a.vivo(true);
      const frase = D().guinos[e.quien + ':' + R.final] || F.fin;
      await di(nombreDe(e.quien), EP.texto(frase));
      await e.espera(leer(frase));
    }
    async function coda() {
      if (!R.regusto) return;
      entraEn('coda');
      const texto = EP.texto(T.regusto, { cosa: aromaDe(R.aroma) });
      di(null, texto);
      const eco = L.gags[R.regusto];
      await Promise.all([
        e.espera(leer(texto)),
        (async () => {
          if (EP.reducido || !eco || !eco.coda) return;
          await e.espera(500);
          a.vivo(false);
          try { await eco.coda(e); } catch (err) { console.error(err); }
          e.recoge();
          a.vivo(true);
        })()
      ]);
    }

    // ------------------------------------------------------------ 6. el panel
    function sube(panel) {
      C().sube(panel, { dy: panel.alto + b + 8, ms: 480, g });
      // si el panel taparia los pies, el escenario sube
      const arriba = H - b - 8 - panel.alto;
      g.a(e.mundo, { y: -Math.max(0, pie + 10 - arriba) }, { ms: 300, curva: 'vaiven' });
    }
    const panelDe = (...hijos) => C().panel(capa, { ancho, x: px, abajo: b + 8, semilla: 31, clase: 'tea-panel' }, ...hijos);
    const anchoBoton = Math.min(W - 60, 320);

    function elige() {
      return new Promise((hecho) => {
        let panel = null, elegido = false;
        const botones = F.nombres.map((n, i) => C().boton(n, { tipo: 'lila', ancho: anchoBoton, alto: e.baja ? 48 : 54, semilla: 5 + i * 6, al: () => {
          if (elegido) return;
          elegido = true;
          jugada = null;
          if (L.nombra) L.nombra(R.final, i);
          sonar('muybien');
          EP.ui.estrellas(botones[i], { n: 7, color: F.color === 'arcoiris' ? 'amarillo' : F.color });
          g.a(panel, { y: panel.alto + b + 8, op: 0 }, { ms: 260, espera: 180, curva: 'salida' }).then(() => { panel.remove(); hecho(i); });
        } }));
        panel = panelDe(el('h2', { class: 'tea-pregunta', text: T.nueva, style: { fontSize: W < 390 ? '19px' : '21px' } }), ...botones);
        sube(panel);
        jugada = botones[0];
      });
    }

    async function panel() {
      entraEn('panel');
      callaParche().then(() => { if (parche) parche.remove(); });
      a.cara(null);
      a.mira(0, 0);
      await a.parpadea(1);
      a.vivo(true);
      e.reposa();
      const hallados = L.hallados ? L.hallados() : {};
      let nombre = hallados[R.final] ? hallados[R.final].nombre : 0;
      if (nueva) nombre = await elige();
      const n = Math.max(1, Object.keys(L.hallados ? L.hallados() : {}).length), total = Object.keys(D().finales).length;
      const lleno = nueva && n >= total;
      const tam = e.baja ? 60 : 84;
      const sello = L.sello ? L.sello(R.final, { tam, hallado: true }) : EP.ui.dibujo(F.sello, { tam, color: F.color === 'arcoiris' ? 'amarillo' : F.color });
      const hueco = el('div', { class: 'tea-sello', style: { width: tam, height: tam } }, sello);
      const rotulo = el('div', { class: 'tea-rotulo' },
        el('h2', { class: 'tea-pocion', text: F.nombres[nombre] || F.nombres[0], style: { fontSize: W < 390 ? '26px' : '30px' } }),
        el('p', { class: 'tea-cuenta', text: T.cuenta.replace('{n}', n).replace('{total}', total) }));
      const ir = (pantalla, transicion) => { if (EP.pantallas[pantalla]) C().ir(pantalla, {}, transicion); else C().ir('encargo', {}, 'fundido'); };
      const otra = C().boton(T.otra, { tipo: lleno ? 'suave' : 'principal', ancho: anchoBoton, alto: e.baja ? 48 : 56, semilla: 9, al: () => ir('labo', 'fundido') });
      const cuaderno = C().boton(T.cuaderno, { tipo: lleno ? 'principal' : 'suave', ancho: anchoBoton, alto: e.baja ? 46 : 50, semilla: 15, al: () => ir('cuaderno', 'hoja') });
      const caja = panelDe(el('div', { class: 'tea-fila' }, hueco, rotulo), otra, cuaderno);
      g.pose(hueco, { esc: 1.8, op: 0 });
      sube(caja);
      jugada = otra;
      await e.espera(480);
      sonar('corcho');
      await g.a(hueco, { esc: 1, op: 1 }, { ms: 220, curva: 'entrada' });
      if (lleno) for (let i = 0; i < 6; i++) { EP.ui.estrellas([30 + (W - 60) * ((i * 0.37) % 1), techo + 40 + (i % 3) * 60], { n: 7, color: 'amarillo' }); await e.espera(140); }
    }

    async function espectaculo() {
      // para las pruebas: solo el escenario, con el visitante puesto
      if (R.desde === 'nada') { vaciaMatraz(); return; }
      if (R.desde === 'gag' || R.desde === 'panel') {
        vaciaMatraz();
        a.vivo(true);
        if (R.desde === 'gag') { await actua(); await cierra(); await coda(); }
      } else {
        await entra();
        await bebe();
        await actua();
        await cierra();
        await coda();
      }
      await panel();
    }
    espectaculo().catch((err) => console.error(err));

    return {
      e,
      jugada: () => jugada,
      cerrar() {
        g.cancelar();
        capa.removeEventListener('pointerdown', toca);
        EP.anim.velocidad = ritmo;
        L.fase = null;
      }
    };
  }

  EP.pantalla('teatro', {
    entrar(capa, datos) {
      if (actual) actual.cerrar();
      actual = funcion(capa, datos);
      L.escena = actual.e; // para las pruebas
    },
    salir() {
      if (actual) actual.cerrar();
      actual = null;
    },
    jugadas() {
      const boton = actual && actual.jugada();
      return boton && boton.isConnected ? [{ tipo: 'tocar', en: boton }] : [];
    }
  });
})();
