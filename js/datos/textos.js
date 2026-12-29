(() => {
window.EP = window.EP || {}; EP.datos = EP.datos || {};
// Every fixed text of the interface. *bold*, {nombre} = the apprentice's name, {n} = a number, {cosa} = an ingredient with its article.
EP.datos.textos = {
  titulo: 'Escuela de pociones',
  lema: 'Aquí las pociones se hacen *despacio* y *leyendo*.',
  empezar: 'Empezar',
  vuelta: { hola: 'Hola, {nombre}.', cuenta: '{trimestre}: {n} de {total}.', continuar: 'Continuar', nueva: 'Nueva partida', pregunta: '¿Empezar otra partida?' },
  nombre: { pregunta: '¿Cómo se llama la aprendiz?', sugeridos: ['Nara', 'Lía', 'Vera'], otro: 'Otro nombre', escribe: 'Escribe el nombre', listo: '¡Eso es!' },
  trimestres: { titulo: 'Elige tu trimestre', corto: 'Trimestres', ahora: 'Ahora', cuenta: '{n} de {total}', otro: 'Otro trimestre', cambiar: 'Cambiar de trimestre',
    nombres: { otono: 'Primer trimestre', invierno: 'Segundo trimestre', primavera: 'Tercer trimestre', verano: 'Vacaciones' } },
  encargo: { leer: 'Leer la receta', hola: 'Hola, {nombre}. El caldero sigue caliente.', seguir: 'Seguir' },
  receta: { preparar: 'Preparar', siguiente: 'Siguiente ingrediente', ultimo: 'Terminar la poción' },
  etapa: { pista: 'Pista', listo: 'Listo', quitar: 'Quitar', echar: 'Echar al caldero', ensename: 'Enséñame', burp: '¡Burp!', formula: 'Lee la fórmula y haz lo que dice.', diccionario: 'El diccionario del sapo' },
  ritual: { echa: 'Echa *{cosa}* al caldero.', remueve: 'Remueve *despacio*.', remueve_fin: 'Remueve *despacio* hasta que brille.' },
  final: { lista: '¡Poción lista!', estanteria: 'Tu estantería', otro: 'Otro encargo', manana: 'Hasta mañana' },
  estanteria: { titulo: 'La estantería de {nombre}',
    completa: { otono: '¡Primer trimestre completo!', invierno: '¡Segundo trimestre completo!', primavera: '¡Tercer trimestre completo!', verano: '¡Vacaciones completas!' },
    otra_vez: 'Preparar otra vez', cerrar: 'Cerrar', volver: 'Volver al taller', sin_hacer: 'Esta poción todavía no está hecha.' },
  noche: { dormido: 'Ya es de noche en la escuela. Mañana habrá más encargos.', buenas: 'Buenas noches, {nombre}.', vela: 'Encender la vela' },
  fiesta: { titulo: '¡Todas las pociones!', diploma: 'La Escuela de pociones entrega este diploma a', maestra: 'maestra de pociones', firma: 'Firmado: Simón, el sapo', ver: 'Ver el diploma', seguir: 'Seguir preparando pociones' },
  pausa: { titulo: 'Pausa', seguir: 'Seguir', sonido_si: 'Sonido: sí', sonido_no: 'Sonido: no', musica_si: 'Música: sí', musica_no: 'Música: no', taller: 'Volver al taller' },
  gira: 'Gira el teléfono.',
  mayores: { titulo: 'Para mayores', abrir: 'Mantén pulsado dos segundos.', practica: 'Lo que se practica en cada poción',
    guardado_local: 'El progreso se guarda solo en este dispositivo.',
    guardado_nube: 'El progreso se guarda en este dispositivo y en el espacio privado de esta página. El nombre de la aprendiz no sale del dispositivo.',
    guardado_no: 'Este navegador no deja guardar. Apunta el código antes de cerrar.',
    codigo: 'Código para recuperar el progreso', tengo: 'Tengo un código', recuperar: 'Recuperar', codigo_mal: 'Ese código no es correcto. Revísalo letra a letra.', codigo_bien: 'Progreso recuperado.',
    cero: 'Empezar de cero', cero_aviso: 'Se borrarán el nombre y todas las pociones.', cero_si: 'Sí, borrar todo', cero_no: 'No, volver',
    creditos: ['Dibujos de objetos: OpenMoji (openmoji.org), licencia CC BY-SA 4.0. Se han redibujado para este juego y se comparten con la misma licencia.', 'Letras: Almendra y Andika, licencia SIL OFL 1.1.', 'El juego no tiene anuncios, ni compras, ni voz, y no pide datos.'] },
  cargando: 'Calentando el caldero…',
  error: 'Algo se ha derramado. Cierra la página y vuelve a abrirla.'
};
// what each potion practises, in the order of the four subjects of the recipe file (castellano, medio, mates, ingles); shown to the parent only
EP.datos.contenidos = {
  hipo: { castellano: 'M antes de p y b', medio: 'Minerales y utensilios', mates: 'Números hasta 999', ingles: 'Colores y números' },
  luz: { castellano: 'Separar en sílabas', medio: 'Seres vivos y seres inertes', mates: 'Repartir en partes iguales', ingles: 'Colores' },
  prisa: { castellano: 'Ordenar una frase: mayúscula y punto', medio: 'Orientarse en un plano', mates: 'El reloj: las horas y las medias', ingles: 'Dónde está: on, in, under' },
  voz: { castellano: 'Singular y plural; el y la', medio: 'Estaciones y meses', mates: 'Sumar pesas: kilos', ingles: 'Escribir palabras de animales y cosas' },
  abrazos: { castellano: 'Comprender una descripción', medio: 'Partes del árbol', mates: 'Series de 2, 3, 5 y 10', ingles: 'Partes del cuerpo: has got' },
  calor: { castellano: 'Ca, que, qui, co, cu', medio: 'Materiales', mates: 'Multiplicar es sumar grupos iguales', ingles: 'Ropa y colores' },
  hilo: { castellano: 'Preguntas y exclamaciones', medio: 'El viaje del agua', mates: 'Medir en centímetros; el doble', ingles: 'Dónde está: in, on, under, next to' },
  mareo: { castellano: 'Comprender pistas: más de, menos de, no', medio: 'Herbívoros y carnívoros', mates: 'El reloj: y cuarto, menos cuarto', ingles: 'Comida, colores y números' },
  huesos: { castellano: 'Sílabas con ch y ll', medio: 'El esqueleto', mates: 'Números escritos con letras', ingles: 'Partes del cuerpo: cuántas hay' },
  barriga: { castellano: 'Palabras que dicen cómo es algo', medio: 'Puntos cardinales', mates: 'Sumas con llevadas', ingles: 'Escribir palabras de comida' },
  fuego: { castellano: 'R y rr', medio: 'Insectos, arañas y aves', mates: 'Llegar hasta una cantidad', ingles: 'Grande y pequeño: big, small' },
  estornudos: { castellano: 'Palabras que dicen qué hace alguien', medio: 'Partes de la planta', mates: 'La mitad y el doble', ingles: 'Dónde está: behind, in front of, between' },
  huerto: { castellano: 'Frases con porque, cuando y si', medio: 'Ciclos de vida', mates: 'Euros: pagar justo', ingles: 'Escribir palabras del jardín' },
  memoria: { castellano: 'Descripciones con dos datos', medio: 'Leer un mapa', mates: 'Series que suben y que bajan', ingles: 'Largo y corto: long, short' },
  arcoiris: { castellano: 'Sílabas y palabras escondidas', medio: 'Vertebrados e invertebrados', mates: 'Una hora y media hora más', ingles: 'Colores del jardín' },
  flotar: { castellano: 'Sílabas con fl, br y gr', medio: 'Qué flota; animales del agua', mates: 'Medir, quitar y hacer la mitad', ingles: 'Escribir palabras del mar' },
  sombra: { castellano: 'Sinónimos y antónimos', medio: 'Puntos cardinales en la playa', mates: 'Hacer grupos iguales', ingles: 'Colores; grande y pequeño' },
  color: { castellano: 'Descripciones con dos datos', medio: 'Los cinco sentidos', mates: 'Ordenar números hasta 999', ingles: 'Has got y hasn’t got' },
  helado: { castellano: 'Interrogación, exclamación y punto', medio: 'Reciclar', mates: 'Cuánto falta: restar', ingles: 'Cosas que se comen y que se llevan puestas' },
  luna: { castellano: 'Ga, gue, gui, güe, güi', medio: 'Partes del día y de la semana', mates: 'Sumas de tres cifras con llevadas', ingles: 'Dónde está: repaso' }
};
})();
