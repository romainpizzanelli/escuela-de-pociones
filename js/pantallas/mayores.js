// Para mayores: lo que se practica, donde se guarda, el codigo, empezar de cero y los creditos. La unica pantalla que se desplaza.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  const el = EP.el;
  const T = () => EP.datos.textos;
  const C = () => EP.curso;
  const ASIGNATURAS = ['mates', 'castellano', 'medio', 'ingles'];

  EP.pantalla('mayores', {
    entrar(capa) {
      const m = EP.medidas(), M = T().mayores, e = EP.almacen.estado;
      capa.classList.add('p-mayores');
      C().tapada(capa, 900);
      const ancho = Math.min(m.ancho - 32, 440);
      const hoja = el('div', { class: 'p-hoja', style: { paddingTop: m.arriba + 16, paddingBottom: m.abajo + 28 } });
      capa.append(hoja);
      const bloque = (...h) => { const b = el('section', { class: 'p-bloque' }, ...h); hoja.append(b); return b; };
      const bot = (texto, al, tipo = 'suave', semilla = 5) => C().boton(texto, { tipo, ancho, alto: 52, al, semilla });
      const cerrar = () => C().ir('estanteria', {}, 'fundido');
      bloque(el('h1', { text: M.titulo }));
      bloque(el('p', { class: 'p-donde', text: EP.almacen.tipo === 'memoria' ? M.guardado_no : EP.nube.tipo === 'con' ? M.guardado_nube : M.guardado_local }));
      const codigo = el('p', { class: 'p-codigo', text: C().codigo() });
      const zona = el('div', { class: 'p-zona-codigo' });
      const tengo = bot(M.tengo, () => {
        const campo = el('input', { type: 'text', class: 'p-campo', maxlength: 14, autocomplete: 'off', autocorrect: 'off', autocapitalize: 'characters', spellcheck: 'false', aria: { label: M.tengo }, placeholder: 'ABC-DEF-GHJ' });
        const nota = el('p', { class: 'p-nota', role: 'status' });
        const ok = bot(M.recuperar, () => {
          const c = C().leeCodigo(campo.value);
          if (!c) { nota.textContent = M.codigo_mal; EP.anim.fotogramas(campo, [{ x: -6, en: 0.2 }, { x: 5, en: 0.45 }, { x: -3, en: 0.7 }, { x: 0, en: 1 }], { ms: 300 }); return; }
          C().recupera(c);
          C().sonar('bien');
          nota.textContent = M.codigo_bien;
          codigo.textContent = C().codigo();
          campo.value = '';
        }, 'principal', 7);
        zona.replaceChildren(campo, ok, nota);
        C().sube(zona, { dy: 16, ms: 300 });
      });
      zona.append(tengo);
      bloque(el('h2', { text: M.codigo }), codigo, zona);

      const lista = el('div', {});
      for (const est of C().TRIMESTRES) {
        lista.append(el('h3', { class: 'p-practica-trimestre', text: T().trimestres.nombres[est] }));
        for (const r of C().deTrimestre(est)) {
        const c = EP.datos.contenidos[r.id];
        lista.append(el('div', { class: 'p-practica' + (e.hechas[r.id] ? ' p-hecha' : '') },
          el('h3', {}, EP.frascos.crear(r.frasco, { tam: 30, color: r.color, fantasma: !e.hechas[r.id] }).el, el('span', { text: r.titulo })),
          el('ul', {}, ASIGNATURAS.map((a) => el('li', { text: c[a] })))));
        }
      }
      bloque(el('h2', { text: M.practica }), lista);

      const cero = el('div', { class: 'p-zona-codigo' });
      const pregunta = () => {
        cero.replaceChildren(el('p', { class: 'p-nota', text: M.cero_aviso }),
          bot(M.cero_no, () => { cero.replaceChildren(bot(M.cero, pregunta)); }, 'principal', 7),
          bot(M.cero_si, () => {
            C().deCero();
            C().ir('nombre', {}, 'fundido');
          }, 'suave', 11));
        C().sube(cero, { dy: 16, ms: 300 });
        cero.scrollIntoView({ block: 'nearest' });
      };
      cero.append(bot(M.cero, pregunta));
      bloque(cero);
      bloque(M.creditos.map((t) => el('p', { class: 'p-credito', text: t })));
      const fin = bot(T().estanteria.cerrar, cerrar, 'principal', 7);
      bloque(fin);
      Array.from(hoja.children).slice(0, 4).forEach((b, i) => C().sube(b, { dy: 22, espera: 120 + i * 70 }));
      this.fin = fin;
    },
    jugadas() { return []; }
  });
})();
