// El muneco del laboratorio (plan 8.4): cualquier visitante, a cualquier talla, movido por cuatro cajas.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const L = EP.labo = EP.labo || {};
  const el = EP.el;

  const CAJAS = ['sitio', 'vuelo', 'cuerpo', 'temblor'];
  const VARS = ['--tinta', '--papel', '--t1', '--t2', '--t3', '--t4', '--t5'];
  const VIOLETAS = { '--tinta': '#0A070C', '--papel': '#FBFAFC', '--t1': '#8E68CF', '--t2': '#40264F', '--t3': '#D9C9EC', '--t4': '#7B6489', '--t5': '#B79BE0' };
  const OJOS_MONSTRUO = { 1: [[100, 88, 19]], 2: [[79, 92, 19], [121, 92, 19]], 3: [[70, 96, 9], [100, 74, 9], [130, 96, 9]] };
  const UNO = { x: 0, y: 0, esc: 1, escX: 1, escY: 1, giro: 0, op: 1 };

  const enReposo = (p) => Math.abs(p.x) <= 1 && Math.abs(p.y) <= 1 && Math.abs(p.esc * p.escX - 1) <= 0.02 && Math.abs(p.esc * p.escY - 1) <= 0.02 &&
    Math.abs(((p.giro % 360) + 540) % 360 - 180) <= 1 && Math.abs(p.op - 1) <= 0.02;
  L.enReposo = enReposo;

  // que colores toma la figura con ese nombre
  function paleta(nombre, def, base) {
    const d = EP.datos.labo;
    const p = d.paletas[nombre];
    if (p) {
      const v = {};
      VARS.forEach((k, i) => { v[k] = p[i]; });
      if ((nombre === 'harina' || nombre === 'hollin') && def.oscuro) v['--tinta'] = d.tintas[nombre];
      return v;
    }
    const c = EP.colores[nombre === 'arcoiris' ? 'amarillo' : nombre];
    if (!c) return base;
    const oscuro = def.oscuro;
    return {
      '--tinta': oscuro ? d.tintas[nombre] || '#1B1030' : nombre === 'perla' ? '#5E4C69' : '#1B1030', '--papel': c.claro, '--t1': c.base,
      '--t2': oscuro ? c.base : c.oscuro, '--t3': c.claro, '--t4': oscuro ? c.base : c.oscuro, '--t5': c.base
    };
  }
  const pon_ = (e, vars) => { for (const k of VARS) if (vars[k]) e.style.setProperty(k, vars[k]); else e.style.removeProperty(k); };

  function figuraDe(def, id, tam) {
    if (def.tipo === 'monstruo') {
      const e = EP.monstruo.crear(def.rasgos, { tam, color: def.color });
      return { el: e, c: null };
    }
    const c = def.tipo === 'especie' ? EP.arte.especie(id, { tam }) : EP.clientes.crear(id, { tam });
    return { el: c.el, c };
  }

  // parpados de un ojo de monstruo, centrados en (0,0)
  function parpados(x, y, r) {
    const n = (v) => +v.toFixed(2), R = r + 2.4;
    const disco = `<circle r="${n(R)}" fill="var(--t1)" stroke="var(--tinta)" stroke-width="3"/>`;
    const linea = (d) => `<path d="${d}" fill="none" stroke="var(--tinta)" stroke-width="4.4" stroke-linecap="round"/>`;
    const cerrado = `M${n(-0.8 * r)} ${n(0.1 * r)}Q0 ${n(0.8 * r)} ${n(0.8 * r)} ${n(0.1 * r)}`;
    const feliz = `M${n(-0.8 * r)} ${n(0.35 * r)}Q0 ${n(-0.85 * r)} ${n(0.8 * r)} ${n(0.35 * r)}`;
    const medio = `<path d="M${n(-R)} 0A${n(R)} ${n(R)} 0 0 1 ${n(R)} 0Z" fill="var(--t1)" stroke="var(--tinta)" stroke-width="3" stroke-linejoin="round"/>`;
    return `<g transform="translate(${x} ${y})"><g class="k-cerrado">${disco}${linea(cerrado)}</g><g class="k-medio">${medio}</g><g class="k-feliz">${disco}${linea(feliz)}</g></g>`;
  }

  L.actor = (quien, { tam = 200, x = 0, y = 0, capa, grupo, sombra = true } = {}) => {
    const d = EP.datos.labo;
    let id = d.visitantes[quien] ? quien : 'gata';
    // mientras no estan las criaturas nuevas, sale la gata
    if (d.visitantes[id].tipo === 'especie' && !(EP.arte && EP.arte.especie)) id = 'gata';
    const def = d.visitantes[id], an = d.anclas[id];
    const g = grupo || EP.anim.grupo();
    const [x0, y0, x1, y1] = an.caja, medio = (x0 + x1) / 2;
    const tam0 = tam;
    let k = 1, t = tam, u = tam / 200;

    const cajas = {};
    for (const n of CAJAS) cajas[n] = el('div', { class: 'tea-caja tea-' + n });
    cajas.sitio.append(cajas.vuelo);
    cajas.vuelo.append(cajas.cuerpo);
    cajas.cuerpo.append(cajas.temblor);
    const { sitio, vuelo, cuerpo, temblor } = cajas;
    const origen = (px, py) => `${(px / 2).toFixed(2)}% ${(py / 2).toFixed(2)}%`;
    for (const n of CAJAS) cajas[n].style.transformOrigin = n === 'vuelo' ? origen(medio, (y0 + y1) / 2) : origen(medio, y1);

    const fig = figuraDe(def, id, tam);
    const figura = fig.el;
    figura.classList.add('tea-figura');
    temblor.append(figura);
    const svg = figura.querySelector('svg');

    // -------------------------------------------------------------- ojos
    let ojos = [], pupilas = [], centros = [];
    if (def.tipo === 'monstruo') {
      const lista = OJOS_MONSTRUO[Math.max(1, Math.min(3, def.rasgos.ojos || 2))];
      const capas = el('g', { class: 'tea-parpados' });
      let html = '';
      Array.from(figura.querySelectorAll('.m-ojo')).forEach((o, i) => {
        const m = /translate\(\s*([-\d.]+)[ ,]+([-\d.]+)/.exec(o.getAttribute('transform') || '');
        const [cx0, cy0, r] = lista[i] || lista[0];
        const cx = m ? +m[1] : cx0, cy = m ? +m[2] : cy0;
        const caja = el('g');
        o.parentNode.insertBefore(caja, o);
        caja.append(o);
        const pup = el('g', { class: 'k-pupilas' });
        const trazos = Array.from(o.children).slice(1);
        pup.append(...trazos);
        o.append(pup);
        ojos.push(caja);
        // las pupilas estan dentro del ojo, que puede ir girado, reflejado o escalado: se lleva la cuenta
        const sc = /scale\(\s*([-\d.]+)(?:[ ,]+([-\d.]+))?/.exec(o.getAttribute('transform') || '');
        const sx = sc ? +sc[1] : 1;
        pupilas.push({ e: pup, paso: 0.22 * r / Math.abs(sx || 1), signo: Math.sign(sx) || 1 });
        centros.push([cx, cy, r]);
        html += parpados(cx, cy, r);
      });
      capas.innerHTML = html;
      figura.querySelector('.m-delante').append(capas);
    } else {
      ojos = Array.from(svg.querySelectorAll('.k-ojos'));
      const dos = id === 'caracol' && ojos.length > 1;
      centros = ojos.map((_, i) => (dos ? [[137, 50], [169, 52]][i] : [an.ojos[0], an.ojos[1]]));
      pupilas = Array.from(svg.querySelectorAll('.k-pupilas'), (e) => ({ e, paso: 4, signo: 1 }));
    }
    ojos.forEach((o, i) => { o.style.transformOrigin = `${centros[i][0]}px ${centros[i][1]}px`; });

    const base = {};
    for (const v of VARS) base[v] = figura.style.getPropertyValue(v) || '';
    const tenia = {};
    for (const v of VARS) tenia[v] = base[v] || VIOLETAS[v];

    const hilo = svg.querySelector('.k-hilo');
    if (hilo) hilo.style.opacity = '0';

    const sombraEl = el('div', { class: 'tea-sombra' });
    let cara = null, color = null, solo = false, ojoK = 1, mx = 0, my = 0;
    let copias = [], props = [];

    function mide() {
      t = tam0 * k;
      u = t / 200;
      for (const n of CAJAS) { cajas[n].style.width = t + 'px'; cajas[n].style.height = t + 'px'; }
      sitio.style.left = (x - medio * u) + 'px';
      sitio.style.top = (y - y1 * u) + 'px';
      for (const f of [figura, ...copias]) {
        f.style.width = t + 'px';
        f.style.height = t + 'px';
        const s = f.querySelector('svg');
        if (def.tipo !== 'monstruo') { s.setAttribute('width', t); s.setAttribute('height', t); }
      }
      const ancho = 0.68 * (x1 - x0) * u;
      Object.assign(sombraEl.style, { width: ancho + 'px', height: '18px', left: (x - ancho / 2) + 'px', top: (y - 17) + 'px' });
      const grande = k > 1.35;
      for (const n of CAJAS) cajas[n].style.willChange = grande ? '' : 'transform';
    }
    mide();
    if (capa) {
      if (sombra) capa.append(sombraEl);
      capa.append(sitio);
    }
    g.pose(sombraEl, { op: 0.32 });

    // -------------------------------------------------------------- donde estan las cosas (sin disposicion)
    function lleva(px, py) {
      let p = [px * u, py * u];
      for (const n of ['temblor', 'cuerpo', 'vuelo', 'sitio']) {
        const q = EP.anim.leer(cajas[n]);
        const ox = medio * u, oy = (n === 'vuelo' ? (y0 + y1) / 2 : y1) * u;
        const r = q.giro * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
        const dx = (p[0] - ox) * q.esc * q.escX, dy = (p[1] - oy) * q.esc * q.escY;
        p = [ox + q.x + dx * c - dy * s, oy + q.y + dx * s + dy * c];
      }
      return [p[0] + x - medio * u, p[1] + y - y1 * u];
    }
    const PUNTOS = {
      ojos: () => [an.ojos[0], an.ojos[1]], boca: () => an.boca, copa: () => [an.copa[0], an.copa[1]], cuello: () => [an.boca[0], an.boca[1] + 24],
      barriga: () => [an.barriga[0], an.barriga[1]], pies: () => [medio, y1], oidoI: () => an.oidos[0], oidoD: () => an.oidos[1]
    };

    const mueve = (e, cambios, ms, curva = 'suave') => {
      if (ms <= 0 || EP.reducido) { g.pose(e, cambios); return Promise.resolve(); }
      return g.a(e, cambios, { ms, curva });
    };

    function tinta(f, ojosDe, nombre) {
      const vars = nombre ? paleta(nombre, def, tenia) : base;
      pon_(f, vars);
      for (const o of ojosDe) {
        let v = {};
        if (nombre === 'hollin') v = def.tipo === 'monstruo' ? { '--tinta': '#0A070C', '--papel': '#FBFAFC', '--t1': '#D9C9EC' } : { '--tinta': '#0A070C', '--papel': '#FBFAFC', '--t3': '#FBFAFC' };
        else if (nombre === 'harina' || nombre === 'sombra') v = tenia;
        pon_(o, v);
      }
    }

    function quitaUno(p) {
      const i = props.indexOf(p);
      if (i >= 0) props.splice(i, 1);
      if (p.parentNode) p.parentNode.remove();
    }

    const a = {
      quien: id, def,
      el: sitio, sitio, vuelo, cuerpo, temblor, figura, sombra: sombraEl,
      get tam() { return t; },
      get u() { return u; },
      get x() { return x; },
      get y() { return y; },
      // la caja pintada en reposo, con las poses a cero
      reposo: () => ({ x0: x - (x1 - x0) / 2 * u, y0: y - (y1 - y0) * u, x1: x + (x1 - x0) / 2 * u, y1: y }),
      ancla(nombre) { const p = (PUNTOS[nombre] || PUNTOS.pies)(); return lleva(p[0], p[1]); },
      visto() {
        const p = [lleva(x0, y0), lleva(x1, y0), lleva(x1, y1), lleva(x0, y1)];
        const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
        return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
      },
      cara(c) {
        cara = c || null;
        for (const f of [figura, ...copias]) {
          f.classList.remove('r-cerrado', 'r-medio', 'r-feliz');
          if (c) f.classList.add('r-' + c);
        }
      },
      async parpadea(n = 1) {
        const antes = cara;
        for (let i = 0; i < n; i++) {
          a.cara('cerrado');
          await g.espera(130);
          a.cara(antes);
          await g.espera(130);
        }
      },
      ojos(esc, ms = 160) {
        ojoK = esc;
        return Promise.all(ojos.map((o) => mueve(o, { esc }, ms)));
      },
      mira(dx, dy, ms = 160) {
        mx = dx; my = dy;
        return Promise.all(pupilas.map((p) => mueve(p.e, { x: dx * p.paso * p.signo, y: dy * p.paso }, ms)));
      },
      // bizco: las pupilas se juntan mirando algo que tiene en la nariz (se deshace con mira)
      bizquea(ms = 160) {
        mx = 1; my = 1;
        return Promise.all(pupilas.map((p, i) => mueve(p.e, { x: (i ? -1 : 1) * (pupilas.length > 1 ? p.paso : 0) * p.signo, y: p.paso }, ms)));
      },
      pinta(nombre) {
        color = nombre || null;
        // de hollin, los parpados tambien se tienen que ver
        figura.classList.toggle('tea-de-hollin', color === 'hollin');
        tinta(figura, ojos, color);
      },
      capa(nombre) {
        const c = figura.cloneNode(true);
        c.classList.remove('ep-vivo', 'tea-vivo');
        c.classList.add('tea-copia');
        const losOjos = def.tipo === 'monstruo' ? Array.from(c.querySelectorAll('.m-ojo'), (o) => o.parentNode) : Array.from(c.querySelectorAll('.k-ojos'));
        tinta(c, losOjos, nombre);
        copias.push(c);
        temblor.append(c);
        return c;
      },
      soloOjos(si) {
        solo = !!si;
        // solos y en un cuerpo oscuro, los parpados negros parecen discos enfadados: van claros
        figura.classList.toggle('tea-parpado-claro', solo && !!def.oscuro);
        svg.style.visibility = si ? 'hidden' : '';
        const vistos = [...ojos, ...svg.querySelectorAll('.k-cerrado, .k-medio, .k-feliz'), ...props.map((p) => p.parentNode)];
        for (const e of vistos) e.style.visibility = si ? 'visible' : '';
        // los blancos de los ojos del caldero no tienen borde: solos hace falta uno
        if (id === 'caldero') {
          for (const o of ojos) {
            for (const blanco of o.querySelectorAll(':scope > [fill="var(--papel)"]')) {
              if (si) { blanco.setAttribute('stroke', 'var(--tinta)'); blanco.setAttribute('stroke-width', '3'); } else { blanco.removeAttribute('stroke'); blanco.removeAttribute('stroke-width'); }
            }
          }
        }
      },
      pon(prop, { esc = 1, color: c } = {}) {
        const [sitioDe, fx, fy, ancho] = d.atrezo[prop] || ['copa', 0.5, 0.9, 0.6];
        const dib = EP.arte && EP.arte.dibujos && EP.arte.dibujos[prop];
        const v = (dib ? dib.v : '0 0 100 100').split(/[\s,]+/).map(Number);
        const cabeza = Math.max(56, Math.min(90, an.copa[2]));
        const s = ancho * cabeza / v[2];
        // el sombrero del caracol va encima de sus ojos, que estan mas altos que la cabeza
        const [ax, ay] = id === 'caracol' && prop === 'sombrero_bruja' ? [an.ojos[0], an.ojos[1] - 13] : (PUNTOS[sitioDe] || PUNTOS.copa)();
        const dentro = el('g', { transform: `scale(${s}) translate(${-v[0] - v[2] * fx} ${-v[1] - v[3] * fy})` });
        dentro.innerHTML = dib ? dib.s : '<rect x="6" y="6" width="88" height="88" rx="8" fill="none" stroke="#8F7C99" stroke-width="3" stroke-dasharray="8 6"/>';
        const medioG = el('g', { class: 'tea-prop', 'data-prop': prop }, dentro);
        pon_(medioG, VIOLETAS);
        const tono = c && EP.colores[c];
        if (tono) [tono.base, tono.oscuro, tono.claro, tono.oscuro, tono.base].forEach((val, i) => medioG.style.setProperty('--t' + (i + 1), val));
        const fuera = el('g', { transform: `translate(${ax} ${ay})` }, medioG);
        if (solo) fuera.style.visibility = 'visible';
        (svg.querySelector(an.cab) || svg).append(fuera);
        props.push(medioG);
        if (esc !== 1) g.pose(medioG, { esc });
        return medioG;
      },
      quita(p) {
        if (p) quitaUno(p);
        else for (const q of props.slice()) if (!q.epRecuerdo) quitaUno(q);
      },
      talla(nueva) {
        k = nueva;
        g.pose(cuerpo, { esc: 1, escX: 1, escY: 1 });
        mide();
      },
      vibra(px, ms) {
        const n = Math.max(2, Math.round(ms / 50));
        const pasos = [];
        for (let i = 1; i <= n; i++) pasos.push({ en: i / n, x: i === n ? 0 : (i % 2 ? px : -px), y: i === n ? 0 : (i % 3 - 1) * px * 0.3, curva: 'linear' });
        return g.fotogramas(temblor, pasos, { ms });
      },
      async salta(alto, { x: dx = 0, ms = 420, aplasta = 0.12 } = {}) {
        await g.a(cuerpo, { escX: 1 + aplasta * 0.7, escY: 1 - aplasta }, { ms: 100, curva: 'vaiven' });
        g.a(cuerpo, { escX: 1 - aplasta * 0.5, escY: 1 + aplasta * 0.6 }, { ms: ms * 0.3, curva: 'entrada' })
          .then(() => g.a(cuerpo, { escX: 1, escY: 1 }, { ms: ms * 0.4, curva: 'vaiven' }));
        const px = EP.anim.leer(sitio).x, sx = EP.anim.leer(sombraEl).x;
        if (dx) {
          g.a(sitio, { x: px + dx }, { ms, curva: 'linear' });
          g.a(sombraEl, { x: sx + dx }, { ms, curva: 'linear' });
        }
        g.fotogramas(sombraEl, [{ esc: 0.72, op: 0.22, en: 0.5, curva: 'salida' }, { esc: 1, op: 0.32, en: 1 }], { ms });
        await g.fotogramas(vuelo, [{ y: 0, en: 0, curva: 'entrada' }, { y: -alto, en: 0.5, curva: 'salida' }, { y: 0, en: 1 }], { ms });
        await g.a(cuerpo, { escX: 1 + aplasta, escY: 1 - aplasta }, { ms: 70, curva: 'entrada' });
        await g.a(cuerpo, { escX: 1, escY: 1 }, { ms: 90, curva: 'suave' });
      },
      async alegria() {
        if (fig.c) {
          a.cara(null);
          fig.c.gesto('alegria');
          await g.espera(1700);
          figura.classList.remove('g-alegria', 'r-feliz');
          return;
        }
        a.cara('feliz');
        const fin = g.espera(1700);
        await a.salta(26 * u, { ms: 400 });
        await a.salta(26 * u, { ms: 400 });
        await fin;
        a.cara(null);
      },
      // el hilo de la arana, que solo se ve mientras baja o sube
      hilo(si, ms = 200) { if (hilo) mueve(hilo, { op: si ? 1 : 0 }, ms); },
      vivo(si) {
        if (fig.c) fig.c.vivo(si);
        else figura.classList.toggle('tea-vivo', !!si);
      },
      quieto() {
        for (const n of CAJAS) g.pose(cajas[n], UNO);
        if (color) a.pinta(null);
        for (const c of copias) c.remove();
        copias = [];
        for (const q of props.slice()) if (!q.epRecuerdo) quitaUno(q);
        if (solo) a.soloOjos(false);
        a.cara(null);
        figura.classList.remove('g-alegria');
        a.ojos(1, 0);
        a.mira(0, 0, 0);
        if (k !== 1) a.talla(1);
        if (hilo) g.pose(hilo, { op: 0 });
        g.pose(sombraEl, { x: 0, y: 0, esc: 1, escX: 1, escY: 1, giro: 0, op: 0.32 });
      },
      fuera() {
        sitio.remove();
        sombraEl.remove();
      },
      // para sobras(): todo lo que no esta como al principio
      desorden() {
        const l = [];
        for (const n of CAJAS) if (!enReposo(EP.anim.leer(cajas[n]))) l.push(n + ' fuera de su sitio');
        if (color) l.push('paleta ' + color);
        if (copias.length) l.push(copias.length + ' copias');
        const sueltos = props.filter((q) => !q.epRecuerdo);
        if (sueltos.length) l.push('atrezo: ' + sueltos.map((q) => q.dataset.prop).join(' '));
        if (solo) l.push('solo ojos');
        if (cara) l.push('cara ' + cara);
        if (Math.abs(ojoK - 1) > 0.02) l.push('ojos ' + ojoK);
        if (mx || my) l.push('mirada');
        if (k !== 1) l.push('talla ' + k);
        const s = EP.anim.leer(sombraEl);
        if (!enReposo({ ...s, op: 1 }) || Math.abs(s.op - 0.32) > 0.02) l.push('sombra');
        return l;
      }
    };
    return a;
  };
})();
