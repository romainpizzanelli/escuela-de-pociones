// El escenario del laboratorio (plan 8.3): el decorado, las palabras comicas y lo que usan los dieciseis gags.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const L = EP.labo = EP.labo || {};
  const el = EP.el;

  L.gags = L.gags || {};
  L.gag = (id, def) => { L.gags[id] = def; };

  const SVG = (w, h, html, vb) => el('svg', { width: w, height: h, viewBox: vb || `0 0 ${w} ${h}`, 'aria-hidden': 'true', html });
  const hex = (c) => (c === 'papel' ? '#FBFAFC' : c === 'tinta' ? '#0A070C' : EP.colores[c] ? EP.colores[c].base : c);
  L.hex = hex;

  // medidas del teatro, tambien para la pantalla
  L.medidasTeatro = () => {
    const m = EP.medidas();
    const W = m.ancho, H = m.alto, a = m.arriba, b = m.abajo;
    const suelo = Math.round(0.68 * H);
    return { W, H, a, b, baja: H - a - b < 600, techo: a + 62, suelo, pie: suelo + 34, cx: Math.round(0.4 * W), mx: W - 52 };
  };

  L.escenario = (capa, { con = [], quien = 'gata', final = 'pum', nivel = 2, regusto = null, grupo } = {}) => {
    const d = EP.datos.labo;
    const g = grupo || EP.anim.grupo();
    const M = L.medidasTeatro();
    const { W, H, b, techo, suelo, pie, cx, mx } = M;
    const vis = d.visitantes[quien] ? quien : 'gata';
    const [c0, , c2] = d.anclas[vis].caja;
    const tam = Math.round(Math.min(0.72 * W, 0.36 * H, 0.66 * W * 200 / (c2 - c0)));

    // ------------------------------------------------------------ relojes: atados al grupo y quietos con la pausa
    const enPausa = () => !!(EP.pausa && EP.pausa.abierta);
    const espera = (ms, o) => g.espera(ms, o).then(async () => { while (enPausa()) await g.espera(120, { vivo: true }); });
    const tras = (fn) => (...args) => fn(...args).then((v) => (enPausa() ? espera(0).then(() => v) : v));
    const g2 = {
      pose: g.pose, a: tras(g.a), fotogramas: tras(g.fotogramas), volar: tras(g.volar), claves: tras(g.claves), mudar: tras(g.mudar),
      espera, cascada: (lista, fn, o) => Promise.all(Array.from(lista, (x, i) => espera(i * ((o && o.paso) || 60)).then(() => fn(x, i)))),
      bucle: g.bucle, grupo: g.grupo, muelle: g.muelle
    };

    // ------------------------------------------------------------ capas
    const capaDe = (nombre) => el('div', { class: 'tea-capa tea-' + nombre, style: { width: W, height: H } });
    const mundo = capaDe('mundo'), detras = capaDe('detras'), negro = capaDe('negro'), medio = capaDe('medio'), delante = capaDe('delante'), letras = capaDe('letras');
    mundo.append(detras, negro, medio, delante, letras);
    capa.append(mundo);
    g.pose(negro, { op: 0 });
    mundo.style.willChange = 'transform';

    const linea = (y) => `<path d="${EP.trazo.linea(EP.trazo.seg([-8, y], [W + 8, y], 40), 5, 3)}" fill="none" stroke="#0A070C" stroke-width="3.4" stroke-linecap="round"/>`;
    detras.append(SVG(W, H, linea(techo) + linea(suelo)));
    const rx = 0.44 * W;
    const alfombra = el('div', { class: 'tea-cosa', style: { left: W / 2 - rx - 3, top: suelo + 38 - 28, width: 2 * rx + 6, height: 56 } },
      SVG(2 * rx + 6, 56, `<ellipse cx="${rx + 3}" cy="28" rx="${rx}" ry="25" fill="#D9C9EC" stroke="#0A070C" stroke-width="3"/><ellipse cx="${rx + 3}" cy="28" rx="${rx - 14}" ry="18" fill="none" stroke="#8E68CF" stroke-width="2.4" stroke-dasharray="8 6"/>`));
    const pata = 'M16 14L10 80M76 14L82 80M46 14V60';
    const mesa = el('div', { class: 'tea-cosa', style: { left: mx - 46, top: pie - 82, width: 92, height: 84, transformOrigin: '50% 100%' } },
      SVG(92, 84, `<path d="${pata}" fill="none" stroke="#0A070C" stroke-width="9" stroke-linecap="round"/><path d="${pata}" fill="none" stroke="#8F7C99" stroke-width="4" stroke-linecap="round"/><path d="M2 4Q46 -2 90 4L88 16Q46 11 4 16Z" fill="#8F7C99" stroke="#0A070C" stroke-width="3.4" stroke-linejoin="round"/>`));
    detras.append(alfombra, mesa);

    // el matraz: el de la mesa del laboratorio, o un frasco mientras no esta
    let matraz = null;
    const colores = con.map((id) => (d.ingredientes[id] ? d.ingredientes[id].color : 'morado')).map((c) => (c === 'arcoiris' ? 'amarillo' : c));
    if (L.matraz) matraz = L.matraz({ tam: 64, con, vivo: true });
    else {
      const f = EP.frascos.crear('matraz', { tam: 62, color: colores[colores.length - 1] || 'morado', lleno: 0.75 });
      f.el.style.transformOrigin = '50% 96%';
      matraz = { el: f.el, boca: [31, 6], vaciar: () => f.llenar(0, { ms: 900 }), vivo() {} };
    }
    const frasco = matraz.el;
    frasco.style.transformOrigin = '50% 96%';
    Object.assign(frasco.style, { position: 'absolute', left: (mx - 32) + 'px', top: (pie - 156) + 'px' });
    medio.append(frasco);
    frasco.style.willChange = mesa.style.willChange = 'transform';

    const azar = EP.azar(Array.from(vis + final + nivel).reduce((s, c) => (s * 31 + c.charCodeAt(0)) | 0, 7));

    // el plan llama `a` al margen de arriba y tambien a la animacion: es la funcion, y en las cuentas vale el margen
    const anima = (...args) => g2.a(...args);
    anima.valueOf = () => M.a;
    const e = {
      W, H, b, baja: M.baja, u: tam / 200, tam, techo, suelo, pie, cx, mx,
      final, F: d.finales[final], nivel, con, quien: vis, colores, regusto,
      segun: (x, y, z) => (e.nivel >= 3 ? z : e.nivel === 2 ? y : x),
      azar, mundo, detras, negro, medio, delante, letras, mesa, frasco, matraz, alfombra,
      pose: g2.pose, a: anima, fotogramas: g2.fotogramas, volar: g2.volar, claves: g2.claves, espera, cascada: g2.cascada, bucle: g2.bucle
    };

    // ------------------------------------------------------------ quienes actuan
    const actores = [];
    e.nuevoActor = (q, { tam: t = tam, x = cx, y = pie, capa: donde = medio, sombra = true } = {}) => {
      const a = L.actor(q, { tam: t, x, y, capa: donde, grupo: g2, sombra });
      actores.push(a);
      return a;
    };
    e.actor = e.nuevoActor(vis);
    const fijos = new Set([...medio.children, ...delante.children, ...letras.children]);

    // ------------------------------------------------------------ deprisa y despacio
    const ritmo = EP.anim.velocidad;
    let rapido = false, enCalma = 0;
    const marcha = () => { EP.anim.velocidad = rapido && !enCalma ? ritmo * 2.5 : ritmo; };
    e.prisa = (si) => { rapido = !!si; marcha(); };
    e.calma = async (fn) => {
      enCalma++; marcha();
      try { await fn(); } finally { enCalma--; marcha(); }
    };
    e.suena = (nombre, o) => { if (EP.sonido) EP.sonido.toca(nombre, o); };

    // ------------------------------------------------------------ palabras
    let palabras = [];
    function fuera(w) {
      if (w.ida) return;
      w.ida = true;
      g.a(w.el, { op: 0, y: -10 }, { ms: 180, curva: 'salida' }).then(() => { w.el.remove(); palabras = palabras.filter((x) => x !== w); w.hecho(); });
    }
    e.callar = () => { for (const w of palabras.slice()) fuera(w); };
    e.palabra = (texto, { en = 'sobre', de = e.actor, tam: cuerpo = 44, color = 'tinta', giro = -6, ms, desde = 0.3, junto = false, papel = false, letras: unaAUna = false } = {}) => {
      // la que se sustituye desaparece en el acto: dos palabras encima no se leen
      if (!junto) {
        for (const w of palabras) { w.ida = true; w.el.remove(); w.hecho(); }
        palabras = [];
      }
      const p = el('p', { class: 'tea-palabra' });
      let talla = cuerpo;
      const escribe = (t) => {
        p.textContent = '';
        p.style.fontSize = talla + 'px';
        if (unaAUna) {
          const letrasT = Array.from(t);
          letrasT.forEach((c, i) => p.append(el('span', { text: c, style: { fontSize: Math.max(16, Math.round(talla * (0.36 + 0.64 * i / Math.max(1, letrasT.length - 1)))) + 'px' } })));
        } else p.textContent = t;
      };
      p.style.color = hex(color);
      escribe(texto);
      letras.append(p);
      const margen = papel ? 13 : 4;
      const sala = { x0: 8 + margen, x1: W - 8 - margen, y0: techo + 6 + margen, y1: H - b - 8 - margen };
      const r = giro * Math.PI / 180, co = Math.cos(r), si = Math.sin(r);
      let w, h, caja;
      const mide = () => {
        w = p.offsetWidth; h = p.offsetHeight;
        // las esquinas giradas, respecto al centro del borde de abajo
        const q = [[-w / 2, 0], [w / 2, 0], [-w / 2, -h], [w / 2, -h]].map(([x, y]) => [x * co - y * si, x * si + y * co]);
        const xs = q.map((v) => v[0]), ys = q.map((v) => v[1]);
        caja = { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
        return Math.min(1, (sala.x1 - sala.x0) / (caja.x1 - caja.x0));
      };
      let k = mide();
      if (k < 0.7 && texto.includes(' ')) {
        const frase = /[.!?…]\s+/.exec(texto);
        let corte = frase ? frase.index + frase[0].length - 1 : -1;
        if (corte < 0 || corte >= texto.length - 2) {
          corte = -1;
          for (let i = 0; i < texto.length; i++) if (texto[i] === ' ' && (corte < 0 || Math.abs(i - texto.length / 2) < Math.abs(corte - texto.length / 2))) corte = i;
        }
        p.style.whiteSpace = 'pre';
        escribe(texto.slice(0, corte).trimEnd() + '\n' + texto.slice(corte + 1).trimStart());
        k = mide();
      }
      while (k < 1 && talla > 16) {
        talla = Math.max(16, Math.min(talla - 1, Math.floor(talla * k)));
        escribe(p.textContent);
        k = mide();
      }

      let px, py;
      const sitioDe = () => {
        if (Array.isArray(en)) return en;
        if (en === 'pies') return [de.ancla('pies')[0], pie + 46];
        if (en === 'mesa') return [mx, pie - 162];
        if (en === 'centro') return [W / 2, Math.round(H * 0.44)];
        if (en === 'boca') {
          const q = de.ancla('boca'), hueco = 22 * de.u;
          return [q[0] + hueco + w / 2 > W - 12 ? q[0] - hueco - w / 2 : q[0] + hueco + w / 2, q[1] + h * 0.7];
        }
        const v = de.visto(), rep = de.reposo();
        // quien lleva los ojos arriba del todo (el caracol) necesita mas hueco: al estirarse suben a la palabra
        const alza = de.ancla('ojos')[1] - rep.y0 < 24 * de.u ? 30 * de.u : 0;
        return [(v.x0 + v.x1) / 2, Math.min(v.y0, rep.y0) - 10 - alza];
      };
      [px, py] = sitioDe();
      px = Math.max(sala.x0 - caja.x0, Math.min(sala.x1 - caja.x1, px));
      py = Math.max(sala.y0 - caja.y0, Math.min(sala.y1 - caja.y1, py));
      Object.assign(p.style, { left: (px - w / 2) + 'px', top: (py - h) + 'px' });
      if (papel) {
        const hoja = el('div', { class: 'tea-papel', style: { left: -10, top: -10, width: w + 20, height: h + 20 }, html: EP.trazo.parche(w + 20, h + 20, { costura: null, grosor: 3, semilla: 11 }) });
        p.prepend(hoja);
      }

      let hecho;
      const promesa = new Promise((ok) => { hecho = ok; });
      const palabraViva = { el: p, hecho, ida: false };
      palabras.push(palabraViva);
      if (EP.reducido) g.pose(p, { giro, op: 1 });
      else {
        g.pose(p, { giro, esc: desde, op: desde >= 1 ? 1 : 0 });
        g.a(p, { esc: 1, op: 1 }, { ms: 260, curva: 'gelatina' });
        if (unaAUna) {
          Array.from(p.querySelectorAll('span')).forEach((s, i) => {
            g.pose(s, { esc: 0.2, op: 0 });
            g.a(s, { esc: 1, op: 1 }, { ms: 220, espera: i * 60, curva: 'gelatina' });
          });
        }
      }
      if (ms !== Infinity && !e.fija) espera(ms === undefined ? 500 + 200 * texto.trim().split(/\s+/).length : ms).then(() => fuera(palabraViva));
      return promesa;
    };
    e.dice = (i, o) => e.palabra(e.F.dice[i], o);

    // ------------------------------------------------------------ recuerdos, desorden y orden
    e.recuerda = (cosa) => { cosa.epRecuerdo = true; return cosa; };
    const CUATRO = () => [['mesa', mesa], ['matraz', frasco], ['alfombra', alfombra], ['mundo', mundo]];
    e.sobras = () => {
      const l = [];
      actores.forEach((a, i) => {
        const quienEs = i ? `actor ${i}: ` : '';
        if (i && a.sitio.isConnected && !a.sitio.epRecuerdo) l.push(quienEs + 'sigue en escena');
        else if (!i) l.push(...a.desorden());
      });
      for (const [n, c] of CUATRO()) if (!L.enReposo(EP.anim.leer(c))) l.push(n + ' fuera de su sitio');
      for (const c of [medio, delante, letras]) {
        for (const x of c.children) {
          if (fijos.has(x) || x.epRecuerdo || actores.some((a) => a.sitio === x || a.sombra === x)) continue;
          l.push('queda ' + (x.getAttribute('class') || x.tagName) + ' ' + (x.textContent || '').slice(0, 20));
        }
      }
      if (EP.anim.leer(negro).op > 0.02) l.push('oscuridad');
      return l;
    };
    e.recoge = () => {
      for (let i = actores.length - 1; i > 0; i--) if (!actores[i].sitio.epRecuerdo) { actores[i].fuera(); actores.splice(i, 1); }
      e.actor.quieto();
      for (const c of [medio, delante, letras]) {
        for (const x of Array.from(c.children)) if (!fijos.has(x) && !x.epRecuerdo && !actores.some((a) => a.sitio === x || a.sombra === x)) x.remove();
      }
      palabras = [];
      if (frasco.parentNode !== medio) medio.insertBefore(frasco, medio.firstChild);
      for (const [, c] of CUATRO()) g.pose(c, { x: 0, y: 0, esc: 1, escX: 1, escY: 1, giro: 0, op: 1 });
      g.pose(negro, { op: 0 });
      if (e.efectos) e.efectos.limpia();
    };
    // al acabar el espectaculo
    e.reposa = () => { for (const c of [mundo, mesa, frasco]) c.style.willChange = ''; for (const a of actores) for (const n of ['sitio', 'vuelo', 'cuerpo', 'temblor']) a[n].style.willChange = ''; };
    L.efectos(e, g2);
    return e;
  };
})();
