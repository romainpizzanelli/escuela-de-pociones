(() => {
window.EP = window.EP || {}; EP.datos = EP.datos || {};
// buscar: {escenario:'estante'|'baldas'|'jardin'|'agua'|'mar', cosas?:[dibujo] (not for 'estante', whose objects are EP.datos.estante.zonas), bien:[dibujo or zone id]}   all of `bien` must be found
// tarros: {tarros:[{id, texto, dibujo?, color?}], cosas:[[dibujo, id tarro]], nombres?:{dibujo: label}}
// rueda:  {piezas:[{d?, t}] in clockwise order starting at the top left corner, fija: index already placed, ciclo:false when the last one does not lead to the first}
// montar: {figura, fase:'piezas'|'nombres'|'pistas'}   the parts, names and clues of each figure live in EP.datos.figuras
// plano:  {mapa:{cosas:{nombre:[col,fila]}, agua?, puente?, bosque?}, brujula?, inicio?, ficha?, modo:'ruta'|'ir'|'tocar'|'corto', ...}   grid of 5 columns x 4 rows, [0,0] top left
EP.datos.figuras = {
  arbol:   { partes: [ { id: 'raices', nombre: 'raíces', pista: 'Sujetan el árbol y beben agua del suelo.' }, { id: 'tronco', nombre: 'tronco', pista: 'Es duro y sostiene las ramas.' }, { id: 'ramas', nombre: 'ramas', pista: 'Salen del tronco y de ellas cuelgan las hojas.' }, { id: 'hojas', nombre: 'hojas', pista: 'Son verdes y toman la luz del sol.' }, { id: 'frutos', nombre: 'frutos', pista: 'Dentro están las semillas.' } ] },
  esqueleto: { partes: [ { id: 'craneo', nombre: 'cráneo', pista: 'Protege el cerebro.' }, { id: 'columna', nombre: 'columna', pista: 'Va por el centro de la espalda.' }, { id: 'costillas', nombre: 'costillas', pista: 'Protegen el corazón y los pulmones.' }, { id: 'brazos', nombre: 'brazos', pista: 'Nos sirven para abrazar.' }, { id: 'piernas', nombre: 'piernas', pista: 'Nos sirven para caminar.' } ] },
  flor:    { partes: [ { id: 'raiz', nombre: 'raíz', pista: 'Está bajo tierra y bebe agua.' }, { id: 'tallo', nombre: 'tallo', pista: 'Sujeta la planta y lleva el agua hacia arriba.' }, { id: 'hojas', nombre: 'hojas', pista: 'Son verdes y toman la luz del sol.' }, { id: 'flor', nombre: 'flor', pista: 'De ella nacerá el fruto.' } ] },
  sentidos: { partes: [ { id: 'ojos', nombre: 'vista', pista: 'Veo un arcoíris.' }, { id: 'orejas', nombre: 'oído', pista: 'Escucho una canción.' }, { id: 'nariz', nombre: 'olfato', pista: 'Huelo una flor.' }, { id: 'lengua', nombre: 'gusto', pista: 'Saboreo un helado.' }, { id: 'mano', nombre: 'tacto', pista: 'Noto que algo es suave.' } ] }
};
// written name of everything that carries a label on screen (buscar, tarros, plano). A step may override some of them with its own `nombres`.
EP.datos.nombres = {
  abeja: 'abeja', aguila: 'águila', arana: 'araña', arbol: 'árbol', barco: 'barco', bolsa: 'bolsa', bosque: 'bosque', botella_cristal: 'botella', botella_plastico: 'botella',
  brik: 'brik', bufanda: 'bufanda', buho: 'búho', caballo: 'caballo', cabra: 'cabra', caja: 'caja', campana: 'campana', cangrejo: 'cangrejo', caracol: 'caracol', carta: 'carta',
  casa: 'casa', castillo: 'castillo', cocodrilo: 'cocodrilo', conejo: 'conejo', corcho: 'corcho', cubo: 'cubo', elefante: 'elefante', estrella: 'estrella', faro: 'faro', flor: 'flor',
  flotador: 'flotador', fuente: 'fuente', gallo: 'gallo', gato: 'gato', girasol: 'girasol', guantes: 'guantes', hormiga: 'hormiga', jirafa: 'jirafa', lata: 'lata', leon: 'león',
  libro: 'libro', llave: 'llave', lobo: 'lobo', lombriz: 'lombriz', manzana: 'manzana', mariposa: 'mariposa', mariquita: 'mariquita', martillo: 'martillo', medusa: 'medusa',
  molino: 'molino', moneda: 'moneda', mosca: 'mosca', nube: 'nube', oruga: 'oruga', oveja: 'oveja', pajaro: 'pájaro', palmera: 'palmera', pato: 'pato', pelota: 'pelota',
  periodico: 'periódico', pez: 'pez', piedra: 'piedra', pluma: 'pluma', pozo: 'pozo', puente: 'puente', pulpo: 'pulpo', rana: 'rana', raton: 'ratón', rio: 'río', serpiente: 'serpiente',
  seta: 'seta', sombrilla: 'sombrilla', tarro: 'tarro', taza: 'taza', tiburon: 'tiburón', tortuga: 'tortuga', tronco: 'tronco', vaca: 'vaca', vela: 'vela', yogur: 'yogur', zapato: 'zapato'
};
// the illustrated shelf (arte/img/estante.webp, 390 x 963 css px). caja: [x, y, w, h] tappable box. etiqueta: [x, y, w, degrees] label patch, only for the named ones.
EP.datos.estante = { ancho: 390, alto: 963, inicio: 105, zonas: [
  { id: 'lavanda', nombre: 'lavanda', caja: [0, 80, 92, 232], etiqueta: [2, 323, 100, 5] },
  { id: 'romero', nombre: 'romero', caja: [100, 125, 96, 208], etiqueta: [104, 345, 94, 6] },
  { id: 'amatista', nombre: 'amatista', caja: [194, 216, 113, 141], etiqueta: [203, 370, 116, 6] },
  { id: 'matraz', caja: [0, 423, 65, 177] },
  { id: 'setas', nombre: 'setas', caja: [68, 405, 114, 210], etiqueta: [82, 593, 80, 3] },
  { id: 'ramita', caja: [185, 563, 100, 62] },
  { id: 'frasco', caja: [35, 680, 82, 120] },
  { id: 'botella', caja: [117, 688, 40, 104] },
  { id: 'tarrito', caja: [10, 800, 65, 85] },
  { id: 'mortero', nombre: 'mortero', caja: [110, 720, 167, 168], etiqueta: [142, 892, 104, 1] },
  { id: 'hojas', caja: [262, 795, 68, 90] }
] };
EP.datos.medio = {
  // ---------------------------------------------------------------- OTOÑO
  hipo: { mecanica: 'buscar', dibujo: 'amatista', nombre: 'la amatista',
    pistas: ['Un mineral no es una planta. Es duro, como una piedra.', 'Fíjate bien: tiene puntas y brilla con la luz.'],
    variantes: [
      { linea: 'un mineral que brilla', pasos: [
        { escenario: 'estante', bien: ['amatista'], enunciado: '*Busca* un mineral que brilla.' },
        { escenario: 'estante', bien: ['mortero'], enunciado: '*Busca* algo que sirve para machacar.', pistas: ['Machacar es golpear algo hasta hacerlo polvo.', 'Mueve la estantería. Tiene forma de cuenco y un palo gordo dentro.'] }] },
      { linea: 'algo con pie y sombrero', dibujo: 'seta', nombre: 'las setas', pasos: [
        { escenario: 'estante', bien: ['setas'], enunciado: '*Busca* algo del bosque que tiene pie y sombrero.', pistas: ['No es una planta. Sale en otoño, cuando llueve.', 'El sombrero es redondo y está encima del pie.'] },
        { escenario: 'estante', bien: ['lavanda'], enunciado: '*Busca* un tarro lleno de flores.', pistas: ['Las setas no son flores. Tampoco son plantas.', 'Mueve la estantería. Las flores de esta planta son pequeñas y moradas.'] }] }] },
  luz: { mecanica: 'tarros', dibujo: 'corazon', nombre: 'la chispa de vida',
    pistas: ['Un ser vivo nace, crece y se alimenta.', 'Las plantas también son seres vivos.'],
    variantes: [
      { linea: 'una chispa de vida', pasos: [
        { tarros: [{ id: 'si', texto: 'Ser vivo' }, { id: 'no', texto: 'No es un ser vivo' }], cosas: [['seta', 'si'], ['piedra', 'no'], ['arbol', 'si'], ['llave', 'no'], ['flor', 'si'], ['vela', 'no'], ['pajaro', 'si'], ['libro', 'no']], enunciado: 'Guarda cada cosa en *su tarro*.' }] },
      { linea: 'una chispa de vida', pasos: [
        { tarros: [{ id: 'si', texto: 'Ser vivo' }, { id: 'no', texto: 'No es un ser vivo' }], cosas: [['nube', 'no'], ['caracol', 'si'], ['campana', 'no'], ['rana', 'si'], ['girasol', 'si'], ['zapato', 'no'], ['arbol', 'si'], ['estrella', 'no']], enunciado: 'Guarda cada cosa en *su tarro*.' }] }] },
  prisa: { mecanica: 'plano', dibujo: 'mapa', nombre: 'el mapa',
    pistas: ['Cada casilla es un paso. La casilla de salida no se cuenta.', 'Haz primero una parte del camino y después la otra.'],
    variantes: [
      { linea: 'el camino más corto', pasos: [
        { modo: 'ruta', ficha: 'caracol', mapa: { cosas: { casa: [3, 1], arbol: [4, 1], pozo: [4, 3], castillo: [0, 0], molino: [1, 2] } }, inicio: [0, 3], ruta: [['derecha', 3], ['arriba', 2]], meta: [3, 1], enunciado: 'Lleva a Rayo a la fiesta: *3 pasos a la derecha* y *2 hacia arriba*.' },
        { modo: 'ruta', ficha: 'caracol', mapa: { cosas: { casa: [3, 1], arbol: [4, 1], pozo: [4, 3], castillo: [0, 0], molino: [1, 2] } }, inicio: [3, 1], ruta: [['arriba', 1], ['izquierda', 3]], meta: [0, 0], enunciado: 'Ve a por la música: *1 paso hacia arriba* y *3 a la izquierda*.' },
        { modo: 'corto', ficha: 'caracol', mapa: { cosas: { casa: [3, 1] } }, inicio: [0, 1], meta: [3, 1], bien: 'azul', caminos: { rojo: [[0,1],[0,0],[1,0],[2,0],[3,0],[4,0],[4,1],[3,1]], azul: [[0,1],[1,1],[1,2],[2,2],[2,1],[3,1]], amarillo: [[0,1],[0,2],[0,3],[1,3],[2,3],[3,3],[4,3],[4,2],[3,2],[3,1]] }, enunciado: 'Rayo vuelve a casa. *Elige el camino más corto*.', pistas: ['Que tenga curvas no quiere decir que sea largo.', 'Cuenta los pasos de cada camino.'] }] },
      { linea: 'el camino más corto', pasos: [
        { modo: 'ruta', ficha: 'caracol', mapa: { cosas: { castillo: [2, 0], casa: [4, 1], pozo: [0, 3], arbol: [1, 1], molino: [3, 2] } }, inicio: [4, 3], ruta: [['izquierda', 2], ['arriba', 3]], meta: [2, 0], enunciado: 'Lleva a Rayo a la fiesta: *2 pasos a la izquierda* y *3 hacia arriba*.' },
        { modo: 'ruta', ficha: 'caracol', mapa: { cosas: { castillo: [2, 0], casa: [4, 1], pozo: [0, 3], arbol: [1, 1], molino: [3, 2] } }, inicio: [2, 0], ruta: [['abajo', 1], ['derecha', 2]], meta: [4, 1], enunciado: 'Ve a por la música: *1 paso hacia abajo* y *2 a la derecha*.' },
        { modo: 'corto', ficha: 'caracol', mapa: { cosas: { casa: [3, 2] } }, inicio: [0, 2], meta: [3, 2], bien: 'rojo', caminos: { rojo: [[0,2],[1,2],[1,1],[2,1],[2,2],[3,2]], azul: [[0,2],[0,3],[1,3],[2,3],[3,3],[4,3],[4,2],[3,2]], amarillo: [[0,2],[0,1],[0,0],[1,0],[2,0],[3,0],[4,0],[4,1],[3,1],[3,2]] }, enunciado: 'Rayo vuelve a casa. *Elige el camino más corto*.', pistas: ['Que tenga curvas no quiere decir que sea largo.', 'Cuenta los pasos de cada camino.'] }] }] },
  voz: { mecanica: 'rueda', dibujo: 'hoja', nombre: 'la hoja de otoño',
    pistas: ['Fíjate en la pieza que ya está puesta y sigue la flecha.', 'Di el orden en voz baja, desde el principio.'],
    variantes: [
      { linea: 'una hoja de otoño', pasos: [
        { piezas: [{ d: 'hoja', t: 'otoño' }, { d: 'copo', t: 'invierno' }, { d: 'flor', t: 'primavera' }, { d: 'sol', t: 'verano' }], fija: 0, enunciado: '*Ordena* las estaciones del año.', pistas: ['Después de los días de hojas secas llega el frío.', 'Cuando se va la nieve, salen las flores.'] },
        { piezas: [{ t: 'septiembre' }, { t: 'octubre' }, { t: 'noviembre' }, { t: 'diciembre' }], fija: 0, ciclo: false, enunciado: '*Ordena* los meses, desde *septiembre*.', pistas: ['En septiembre empieza el cole. ¿Qué mes viene después?', 'El último mes del año es diciembre.'] }] },
      { linea: 'una hoja de otoño', pasos: [
        { piezas: [{ d: 'flor', t: 'primavera' }, { d: 'sol', t: 'verano' }, { d: 'hoja', t: 'otoño' }, { d: 'copo', t: 'invierno' }], fija: 0, enunciado: '*Ordena* las estaciones del año.', pistas: ['Después de las flores llega el calor.', 'Las hojas se caen antes de que llegue la nieve.'] },
        { piezas: [{ t: 'marzo' }, { t: 'abril' }, { t: 'mayo' }, { t: 'junio' }], fija: 0, ciclo: false, enunciado: '*Ordena* los meses, desde *marzo*.', pistas: ['Empieza por enero y di los meses en voz baja.', 'En junio se acaba el cole.'] }] }] },
  abrazos: { mecanica: 'montar', dibujo: 'arbol', nombre: 'el árbol',
    pistas: ['Empieza por abajo: ¿qué parte está dentro de la tierra?', 'Mira la forma de cada hueco.'],
    variantes: [
      { linea: 'un árbol entero', pasos: [
        { figura: 'arbol', fase: 'piezas', enunciado: '*Monta* el árbol.' },
        { figura: 'arbol', fase: 'nombres', enunciado: 'Ata cada *nombre* a su parte.', pistas: ['Empieza por el que conoces mejor.', 'Las raíces están abajo. Los frutos se pueden comer.'] }] },
      { linea: 'un árbol entero', pasos: [
        { figura: 'arbol', fase: 'nombres', enunciado: 'Ata cada *nombre* a su parte.', pistas: ['Empieza por el que conoces mejor.', 'Las raíces están abajo. Los frutos se pueden comer.'] },
        { figura: 'arbol', fase: 'pistas', enunciado: 'Lee y *toca* la parte del árbol.', pistas: ['Piensa para qué sirve cada parte.', 'Lee otra vez la frase y mira el árbol de abajo arriba.'] }] }] },
  // ---------------------------------------------------------------- INVIERNO
  calor: { mecanica: 'buscar', dibujo: 'ovillo', nombre: 'el ovillo de lana',
    pistas: ['Piensa de qué está hecha cada cosa.', '¿Es dura o blanda? ¿Se puede romper? ¿Brilla?'],
    variantes: [
      { linea: 'dos cosas de lana', pasos: [
        { escenario: 'baldas', cosas: ['guantes', 'libro', 'llave', 'vela', 'tronco', 'bufanda', 'campana', 'taza'], bien: ['guantes', 'bufanda'], enunciado: '*Busca dos* cosas de *lana*.', pistas: ['La lana sale del pelo de las ovejas.', 'Es blanda y da calor.'] },
        { escenario: 'baldas', cosas: ['guantes', 'libro', 'llave', 'vela', 'tronco', 'bufanda', 'campana', 'taza'], bien: ['llave', 'campana'], enunciado: '*Busca dos* cosas de *metal*.', pistas: ['El metal es duro y frío, y suele brillar.', 'Si lo golpeas, suena.'] },
        { escenario: 'baldas', cosas: ['guantes', 'libro', 'llave', 'vela', 'tronco', 'bufanda', 'campana', 'taza'], bien: ['tronco'], enunciado: '*Busca una* cosa de *madera*.', pistas: ['La madera sale de los árboles.', 'El libro es de papel. La taza es de barro.'] }] },
      { linea: 'una bufanda de lana', dibujo: 'bufanda', nombre: 'la bufanda', pasos: [
        { escenario: 'baldas', cosas: ['botella_cristal', 'libro', 'llave', 'bufanda', 'tarro', 'moneda', 'periodico', 'tronco'], bien: ['libro', 'periodico'], enunciado: '*Busca dos* cosas de *papel*.', pistas: ['El papel se dobla y se rompe con las manos.', 'En las dos cosas se puede leer.'] },
        { escenario: 'baldas', cosas: ['botella_cristal', 'libro', 'llave', 'bufanda', 'tarro', 'moneda', 'periodico', 'tronco'], bien: ['botella_cristal', 'tarro'], enunciado: '*Busca dos* cosas de *cristal*.', pistas: ['El cristal deja ver lo que hay dentro.', 'Es duro, pero se rompe si se cae.'] },
        { escenario: 'baldas', cosas: ['botella_cristal', 'libro', 'llave', 'bufanda', 'tarro', 'moneda', 'periodico', 'tronco'], bien: ['bufanda'], enunciado: '*Busca una* cosa de *lana*.', pistas: ['La lana sale del pelo de las ovejas.', 'Es blanda y da calor.'] }] }] },
  hilo: { mecanica: 'rueda', dibujo: 'gota', nombre: 'la gota viajera',
    pistas: ['Fíjate en la pieza que ya está puesta. ¿Qué pasa después?', 'El calor hace subir el agua. El frío la hace bajar en forma de lluvia o de nieve.'],
    variantes: [
      { linea: 'una gota que ha viajado mucho', pasos: [
        { piezas: [{ d: 'sol', t: 'El sol calienta el agua.' }, { d: 'vapor', t: 'El vapor sube.' }, { d: 'nube', t: 'Se forman nubes.' }, { d: 'lluvia', t: 'Llueve.' }], fija: 0, enunciado: '*Ordena* el viaje del agua.' },
        { piezas: [{ d: 'copo', t: 'Nieva en la montaña.' }, { d: 'montana', t: 'La nieve se derrite.' }, { d: 'rio', t: 'El agua baja por el río.' }, { d: 'ola', t: 'El agua llega al mar.' }], fija: 0, ciclo: false, enunciado: '*Ordena* el viaje de un copo.', pistas: ['¿Dónde cae la nieve primero?', 'Los ríos bajan de las montañas y terminan en el mar.'] }] },
      { linea: 'una gota que ha viajado mucho', pasos: [
        { piezas: [{ d: 'lluvia', t: 'Llueve.' }, { d: 'sol', t: 'El sol calienta el agua.' }, { d: 'vapor', t: 'El vapor sube.' }, { d: 'nube', t: 'Se forman nubes.' }], fija: 0, enunciado: '*Ordena* el viaje del agua.' },
        { piezas: [{ d: 'copo', t: 'Hace mucho frío.' }, { d: 'hielo', t: 'El charco se congela.' }, { d: 'sol', t: 'Sale el sol.' }, { d: 'gota', t: 'El hielo se derrite.' }], fija: 0, ciclo: false, enunciado: '*Ordena* la historia de un charco.', pistas: ['Con mucho frío, el agua se convierte en hielo.', 'El hielo necesita calor para volver a ser agua.'] }] }] },
  mareo: { mecanica: 'tarros', dibujo: 'cartel', nombre: 'el menú',
    pistas: ['Los *herbívoros* comen plantas. Los *carnívoros* comen otros animales.', 'Piensa en lo que has visto comer a cada animal.'],
    variantes: [
      { linea: 'el menú de ocho animales', pasos: [
        { tarros: [{ id: 'planta', texto: 'Come plantas', dibujo: 'hierba' }, { id: 'carne', texto: 'Come otros animales', dibujo: 'hueso' }], cosas: [['conejo', 'planta'], ['lobo', 'carne'], ['vaca', 'planta'], ['aguila', 'carne'], ['oveja', 'planta'], ['serpiente', 'carne'], ['caballo', 'planta'], ['tiburon', 'carne']], enunciado: '¿Qué come cada animal? Llévalo a *su tarro*.' }] },
      { linea: 'el menú de ocho animales', pasos: [
        { tarros: [{ id: 'planta', texto: 'Come plantas', dibujo: 'hierba' }, { id: 'carne', texto: 'Come otros animales', dibujo: 'hueso' }], cosas: [['leon', 'carne'], ['elefante', 'planta'], ['cocodrilo', 'carne'], ['jirafa', 'planta'], ['arana', 'carne'], ['oruga', 'planta'], ['buho', 'carne'], ['cabra', 'planta']], enunciado: '¿Qué come cada animal? Llévalo a *su tarro*.' }] }] },
  huesos: { mecanica: 'montar', dibujo: 'hueso', nombre: 'el hueso',
    pistas: ['Empieza por el cráneo: va arriba del todo.', 'Mira la forma de cada hueco.'],
    variantes: [
      { linea: 'todos los huesos de Clac', pasos: [
        { figura: 'esqueleto', fase: 'piezas', enunciado: '*Monta* a Clac.' },
        { figura: 'esqueleto', fase: 'nombres', enunciado: 'Ata cada *nombre* a su hueso.', pistas: ['Empieza por el que conoces mejor.', 'Tócate la espalda por el centro: eso es la columna.'] }] },
      { linea: 'todos los huesos de Clac', pasos: [
        { figura: 'esqueleto', fase: 'nombres', enunciado: 'Ata cada *nombre* a su hueso.', pistas: ['Empieza por el que conoces mejor.', 'Tócate la espalda por el centro: eso es la columna.'] },
        { figura: 'esqueleto', fase: 'pistas', enunciado: 'Lee y *toca* los huesos.', pistas: ['Piensa para qué sirve cada parte.', 'Busca esa parte en tu cuerpo.'] }] }] },
  barriga: { mecanica: 'plano', dibujo: 'hierba', nombre: 'la menta',
    pistas: ['En este mapa, el *norte* está arriba y el *sur*, abajo.', 'El *este* está a la derecha y el *oeste*, a la izquierda.'],
    variantes: [
      { linea: 'menta del bosque', pasos: [
        { modo: 'ruta', brujula: true, mapa: { cosas: { arbol: [1, 1], molino: [3, 1], pozo: [3, 2], casa: [4, 0], piedra: [0, 0] } }, inicio: [0, 3], ruta: [['este', 1], ['norte', 2]], meta: [1, 1], enunciado: 'Para la menta: *1 paso hacia el este* y *2 hacia el norte*.' },
        { modo: 'ruta', brujula: true, mapa: { cosas: { arbol: [1, 1], molino: [3, 1], pozo: [3, 2], casa: [4, 0], piedra: [0, 0] } }, inicio: [1, 1], ruta: [['sur', 1], ['este', 2]], meta: [3, 2], enunciado: 'Para el agua: *1 paso hacia el sur* y *2 hacia el este*.' },
        { modo: 'tocar', brujula: true, mapa: { cosas: { arbol: [1, 1], molino: [3, 1], pozo: [3, 2], casa: [4, 0], piedra: [0, 0] } }, bien: [3, 1], enunciado: '*Toca* lo que está justo al *norte del pozo*.' }] },
      { linea: 'menta del bosque', pasos: [
        { modo: 'ruta', brujula: true, mapa: { cosas: { arbol: [2, 2], pozo: [1, 0], molino: [2, 0], casa: [4, 1], piedra: [0, 1] } }, inicio: [4, 3], ruta: [['oeste', 2], ['norte', 1]], meta: [2, 2], enunciado: 'Para la menta: *2 pasos hacia el oeste* y *1 hacia el norte*.' },
        { modo: 'ruta', brujula: true, mapa: { cosas: { arbol: [2, 2], pozo: [1, 0], molino: [2, 0], casa: [4, 1], piedra: [0, 1] } }, inicio: [2, 2], ruta: [['oeste', 1], ['norte', 2]], meta: [1, 0], enunciado: 'Para el agua: *1 paso hacia el oeste* y *2 hacia el norte*.' },
        { modo: 'tocar', brujula: true, mapa: { cosas: { arbol: [2, 2], pozo: [1, 0], molino: [2, 0], casa: [4, 1], piedra: [0, 1] } }, bien: [2, 0], enunciado: '*Toca* lo que está justo al *este del pozo*.' }] }] },
  // ---------------------------------------------------------------- PRIMAVERA
  fuego: { mecanica: 'buscar', dibujo: 'hormiga', nombre: 'las cosquillas',
    pistas: ['Los insectos tienen *seis patas*, y muchos tienen alas.', 'Cuenta las patas antes de elegir.'],
    variantes: [
      { linea: 'cosquillas de tres insectos', pasos: [
        { escenario: 'jardin', cosas: ['hormiga', 'caracol', 'abeja', 'conejo', 'arana', 'mariposa', 'tortuga', 'pato'], bien: ['hormiga', 'abeja', 'mariposa'], enunciado: '*Busca tres insectos* en el jardín.' },
        { escenario: 'jardin', cosas: ['hormiga', 'caracol', 'abeja', 'conejo', 'arana', 'mariposa', 'tortuga', 'pato'], bien: ['arana'], enunciado: '*Busca* un animal con *ocho patas*.', pistas: ['No es un insecto: los insectos tienen seis.', 'Teje con hilo muy fino.'] },
        { escenario: 'jardin', cosas: ['hormiga', 'caracol', 'abeja', 'conejo', 'arana', 'mariposa', 'tortuga', 'pato'], bien: ['pato'], enunciado: '*Busca* un animal con *plumas*.', pistas: ['Los animales con plumas son aves.', 'Las aves ponen huevos y tienen pico.'] }] },
      { linea: 'cosquillas de tres insectos', dibujo: 'mariquita', pasos: [
        { escenario: 'jardin', cosas: ['lombriz', 'mariquita', 'rana', 'mosca', 'raton', 'arana', 'gallo', 'hormiga'], bien: ['mariquita', 'mosca', 'hormiga'], enunciado: '*Busca tres insectos* en el jardín.' },
        { escenario: 'jardin', cosas: ['lombriz', 'mariquita', 'rana', 'mosca', 'raton', 'arana', 'gallo', 'hormiga'], bien: ['lombriz'], enunciado: '*Busca* un animal *sin patas*.', pistas: ['Se mueve estirándose y encogiéndose.', 'Vive debajo de la tierra.'] },
        { escenario: 'jardin', cosas: ['lombriz', 'mariquita', 'rana', 'mosca', 'raton', 'arana', 'gallo', 'hormiga'], bien: ['gallo'], enunciado: '*Busca* un animal con *pico*.', pistas: ['Los animales con pico son aves.', 'Las aves tienen plumas y dos patas.'] }] }] },
  estornudos: { mecanica: 'montar', dibujo: 'flor', nombre: 'la flor',
    pistas: ['Empieza por abajo: ¿qué parte está dentro de la tierra?', 'Mira la forma de cada hueco.'],
    variantes: [
      { linea: 'una flor completa', pasos: [
        { figura: 'flor', fase: 'piezas', enunciado: '*Monta* la planta.' },
        { figura: 'flor', fase: 'nombres', enunciado: 'Ata cada *nombre* a su parte.', pistas: ['Empieza por el que conoces mejor.', 'El tallo es largo y sube desde la raíz.'] }] },
      { linea: 'una flor completa', pasos: [
        { figura: 'flor', fase: 'nombres', enunciado: 'Ata cada *nombre* a su parte.', pistas: ['Empieza por el que conoces mejor.', 'El tallo es largo y sube desde la raíz.'] },
        { figura: 'flor', fase: 'pistas', enunciado: 'Lee y *toca* la parte de la planta.', pistas: ['Piensa para qué sirve cada parte.', 'Lee otra vez la frase y mira la planta de abajo arriba.'] }] }] },
  huerto: { mecanica: 'rueda', dibujo: 'mariposa', nombre: 'el aleteo',
    pistas: ['Fíjate en la pieza que ya está puesta. ¿Qué pasa después?', 'Los seres vivos nacen pequeños y van cambiando al crecer.'],
    variantes: [
      { linea: 'el aleteo de una mariposa', pasos: [
        { piezas: [{ d: 'huevos_mariposa', t: 'huevo' }, { d: 'oruga', t: 'oruga' }, { d: 'crisalida', t: 'crisálida' }, { d: 'mariposa', t: 'mariposa' }], fija: 0, enunciado: '*Ordena* la vida de la mariposa.', pistas: ['Del huevo sale un animal que come muchas hojas.', 'La crisálida es como un saquito. Dentro, la oruga cambia.'] },
        { piezas: [{ d: 'huevos_rana', t: 'huevos' }, { d: 'renacuajo', t: 'renacuajo' }, { d: 'renacuajo_patas', t: 'renacuajo con patas' }, { d: 'rana', t: 'rana' }], fija: 0, enunciado: '*Ordena* la vida de la rana.', pistas: ['El renacuajo vive en el agua y nada con la cola.', 'Primero le salen las patas. Después pierde la cola.'] }] },
      { linea: 'el aleteo de una mariposa', pasos: [
        { piezas: [{ d: 'mariposa', t: 'mariposa' }, { d: 'huevos_mariposa', t: 'huevo' }, { d: 'oruga', t: 'oruga' }, { d: 'crisalida', t: 'crisálida' }], fija: 0, enunciado: '*Ordena* la vida de la mariposa.', pistas: ['Las mariposas ponen huevos en las hojas.', 'La crisálida es como un saquito. Dentro, la oruga cambia.'] },
        { piezas: [{ d: 'semilla', t: 'semilla' }, { d: 'brote', t: 'brote' }, { d: 'flor', t: 'flor' }, { d: 'tomate', t: 'tomate' }], fija: 0, enunciado: '*Ordena* la vida de la tomatera.', pistas: ['De la semilla sale una planta muy pequeña: el brote.', 'El fruto nace de la flor.'] }] }] },
  memoria: { mecanica: 'plano', dibujo: 'mapa', nombre: 'el mapa',
    pistas: ['El río no se puede cruzar nadando. Busca por dónde se pasa.', 'Mira el mapa entero antes de empezar a andar.'],
    variantes: [
      { linea: 'el mapa de un tesoro', pasos: [
        { modo: 'ir', mapa: { agua: [[2, 0], [2, 2], [2, 3]], puente: [2, 1], bosque: [[4, 1], [4, 2]], cosas: { pozo: [4, 3], molino: [4, 0], piedra: [0, 3], casa: [0, 1] } }, inicio: [1, 2], meta: [4, 3], por: 'puente', enunciado: 'Ve al *pozo*. Pasa por el *puente*.' },
        { modo: 'ir', mapa: { agua: [[2, 0], [2, 2], [2, 3]], puente: [2, 1], bosque: [[4, 1], [4, 2]], cosas: { pozo: [4, 3], molino: [4, 0], piedra: [0, 3], casa: [0, 1] } }, inicio: [4, 3], meta: [4, 0], sin: 'bosque', enunciado: 'Ve al *molino*, pero *no* entres en el *bosque*.', pistas: ['El bosque son las casillas con árboles.', 'Rodea el bosque aunque el camino sea más largo.'] },
        { modo: 'tocar', mapa: { agua: [[2, 0], [2, 2], [2, 3]], puente: [2, 1], bosque: [[4, 1], [4, 2]], cosas: { pozo: [4, 3], molino: [4, 0], piedra: [0, 3], casa: [0, 1] } }, bien: [0, 2], enunciado: 'El tesoro está *entre la piedra y la casa*. *Toca* la casilla.', pistas: ['*Entre* quiere decir en medio de las dos.', 'Busca primero la piedra y la casa.'] }] },
      { linea: 'el mapa de un tesoro', pasos: [
        { modo: 'ir', mapa: { agua: [[2, 0], [2, 1], [2, 3]], puente: [2, 2], bosque: [[4, 1], [4, 2]], cosas: { castillo: [4, 0], fuente: [4, 3], casa: [0, 1], pozo: [0, 3] } }, inicio: [0, 0], meta: [4, 0], por: 'puente', enunciado: 'Ve al *castillo*. Pasa por el *puente*.' },
        { modo: 'ir', mapa: { agua: [[2, 0], [2, 1], [2, 3]], puente: [2, 2], bosque: [[4, 1], [4, 2]], cosas: { castillo: [4, 0], fuente: [4, 3], casa: [0, 1], pozo: [0, 3] } }, inicio: [4, 0], meta: [4, 3], sin: 'bosque', enunciado: 'Ve a la *fuente*, pero *no* entres en el *bosque*.', pistas: ['El bosque son las casillas con árboles.', 'Rodea el bosque aunque el camino sea más largo.'] },
        { modo: 'tocar', mapa: { agua: [[2, 0], [2, 1], [2, 3]], puente: [2, 2], bosque: [[4, 1], [4, 2]], cosas: { castillo: [4, 0], fuente: [4, 3], casa: [0, 1], pozo: [0, 3] } }, bien: [0, 2], enunciado: 'El tesoro está *entre la casa y el pozo*. *Toca* la casilla.', pistas: ['*Entre* quiere decir en medio de los dos.', 'Busca primero la casa y el pozo.'] }] }] },
  arcoiris: { mecanica: 'tarros', dibujo: 'huella', nombre: 'el saludo',
    pistas: ['Los *vertebrados* tienen huesos por dentro, como tú.', 'La concha y el caparazón no son huesos: están por fuera.'],
    variantes: [
      { linea: 'el saludo de ocho animales', pasos: [
        { tarros: [{ id: 'si', texto: 'Tiene huesos', dibujo: 'hueso' }, { id: 'no', texto: 'No tiene huesos' }], cosas: [['pez', 'si'], ['mariposa', 'no'], ['rana', 'si'], ['pulpo', 'no'], ['pajaro', 'si'], ['caracol', 'no'], ['raton', 'si'], ['arana', 'no']], enunciado: '¿Tiene *huesos* por dentro? Llévalo a su tarro.' }] },
      { linea: 'el saludo de ocho animales', pistas: ['Los *vertebrados* tienen huesos por dentro, como tú.', 'El cangrejo es duro por fuera, pero por dentro no tiene huesos.'], pasos: [
        { tarros: [{ id: 'si', texto: 'Tiene huesos', dibujo: 'hueso' }, { id: 'no', texto: 'No tiene huesos' }], cosas: [['serpiente', 'si'], ['hormiga', 'no'], ['gato', 'si'], ['medusa', 'no'], ['cangrejo', 'no'], ['pato', 'si'], ['lombriz', 'no'], ['caballo', 'si']], enunciado: '¿Tiene *huesos* por dentro? Llévalo a su tarro.' }] }] },
  // ---------------------------------------------------------------- VERANO
  flotar: { mecanica: 'buscar', dibujo: 'corcho', nombre: 'el corcho',
    pistas: ['Prueba sin miedo: echa una cosa y mira qué pasa.', 'No importa solo el tamaño. Las piedras y el metal se hunden.'],
    variantes: [
      { linea: 'tres cosas que flotan', pasos: [
        { escenario: 'agua', cosas: ['llave', 'corcho', 'piedra', 'pelota', 'moneda', 'tronco'], bien: ['corcho', 'pelota', 'tronco'], enunciado: 'Echa cosas al agua. *Busca tres que flotan*.' },
        { escenario: 'mar', cosas: ['conejo', 'pez', 'vaca', 'pulpo', 'gallo'], bien: ['pez', 'pulpo'], enunciado: '*Busca dos* animales que *respiran dentro del agua*.', pistas: ['Nosotros no podemos respirar dentro del agua.', 'Los peces respiran por las branquias, pero hay otro más.'] }] },
      { linea: 'tres cosas que flotan', pasos: [
        { escenario: 'agua', cosas: ['martillo', 'manzana', 'moneda', 'pluma', 'piedra', 'flotador'], bien: ['manzana', 'pluma', 'flotador'], enunciado: 'Echa cosas al agua. *Busca tres que flotan*.' },
        { escenario: 'mar', cosas: ['oveja', 'medusa', 'caballo', 'raton', 'tiburon'], bien: ['medusa', 'tiburon'], enunciado: '*Busca dos* animales que *viven en el mar*.', pistas: ['En el mar no hay hierba ni establos.', 'Uno pica si lo tocas. El otro tiene muchos dientes.'] }] }] },
  sombra: { mecanica: 'plano', dibujo: 'sombrilla', nombre: 'la sombrilla',
    pistas: ['En este mapa, el *norte* está arriba y el *sur*, abajo.', 'El *este* está a la derecha y el *oeste*, a la izquierda.'],
    variantes: [
      { linea: 'sombra de un faro', dibujo: 'faro', nombre: 'la sombra del faro', pasos: [
        { modo: 'tocar', brujula: true, mapa: { cosas: { faro: [2, 1], sombrilla: [[3, 1], [1, 1], [2, 0]], palmera: [1, 3], piedra: [2, 3] } }, bien: [3, 1], enunciado: '*Toca* la sombrilla que está al *este del faro*.' },
        { modo: 'ruta', brujula: true, mapa: { cosas: { faro: [2, 1], sombrilla: [[3, 1], [1, 1], [2, 0]], palmera: [1, 3], piedra: [2, 3] } }, inicio: [3, 1], ruta: [['sur', 2], ['oeste', 2]], meta: [1, 3], enunciado: 'Ahora camina *2 pasos hacia el sur* y *2 hacia el oeste*.' },
        { modo: 'tocar', brujula: true, mapa: { cosas: { faro: [2, 1], sombrilla: [[3, 1], [1, 1], [2, 0]], palmera: [1, 3], piedra: [2, 3] } }, bien: [2, 2], enunciado: 'La sombra fresca está *entre el faro y la piedra*. *Toca* la casilla.', pistas: ['*Entre* quiere decir en medio de las dos cosas.', 'Busca primero el faro y la piedra.'] }] },
      { linea: 'sombra de una palmera', dibujo: 'palmera', nombre: 'la sombra de la palmera', pasos: [
        { modo: 'tocar', brujula: true, mapa: { cosas: { palmera: [2, 2], sombrilla: [[1, 2], [3, 2], [2, 1]], barco: [4, 1], cubo: [4, 3] } }, bien: [1, 2], enunciado: '*Toca* la sombrilla que está al *oeste de la palmera*.' },
        { modo: 'ruta', brujula: true, mapa: { cosas: { palmera: [2, 2], sombrilla: [[1, 2], [3, 2], [2, 1]], barco: [4, 1], cubo: [4, 3] } }, inicio: [1, 2], ruta: [['sur', 1], ['este', 3]], meta: [4, 3], enunciado: 'Ahora camina *1 paso hacia el sur* y *3 hacia el este*.' },
        { modo: 'tocar', brujula: true, mapa: { cosas: { palmera: [2, 2], sombrilla: [[1, 2], [3, 2], [2, 1]], barco: [4, 1], cubo: [4, 3] } }, bien: [4, 2], enunciado: 'La sombra fresca está *entre el cubo y el barco*. *Toca* la casilla.', pistas: ['*Entre* quiere decir en medio de los dos.', 'Busca primero el cubo y el barco.'] }] }] },
  color: { mecanica: 'montar', dibujo: 'mano', nombre: 'los cinco sentidos',
    pistas: ['Mira tu propia cara en un espejo, o tócala con la mano.', 'Mira la forma de cada hueco.'],
    variantes: [
      { linea: 'los cinco sentidos', pasos: [
        { figura: 'sentidos', fase: 'piezas', enunciado: '*Pon* cada parte en su sitio.' },
        { figura: 'sentidos', fase: 'nombres', enunciado: 'Ata cada *sentido* a su parte del cuerpo.', pistas: ['¿Con qué ves? ¿Con qué oyes? ¿Con qué hueles?', 'El *gusto* sirve para saborear. El *tacto*, para notar si algo es suave o áspero.'] }] },
      { linea: 'los cinco sentidos', pasos: [
        { figura: 'sentidos', fase: 'nombres', enunciado: 'Ata cada *sentido* a su parte del cuerpo.', pistas: ['¿Con qué ves? ¿Con qué oyes? ¿Con qué hueles?', 'El *gusto* sirve para saborear. El *tacto*, para notar si algo es suave o áspero.'] },
        { figura: 'sentidos', fase: 'pistas', enunciado: 'Lee y *toca* la parte del cuerpo.', pistas: ['Imagina que lo haces. ¿Qué parte del cuerpo usas?', 'Hazlo de verdad: huele, escucha, mira, toca…'] }] }] },
  helado: { mecanica: 'tarros', dibujo: 'ola', nombre: 'la brisa del mar',
    pistas: ['¿De qué está hecho? El *vidrio* es el cristal de las botellas y los tarros.', 'Los *envases* son de plástico, de lata o de brik.'],
    variantes: [
      { linea: 'la brisa de una playa limpia', pasos: [
        { tarros: [{ id: 'env', texto: 'Envases', color: 'amarillo' }, { id: 'pap', texto: 'Papel y cartón', color: 'azul' }, { id: 'vid', texto: 'Vidrio', color: 'verde' }], cosas: [['lata', 'env'], ['periodico', 'pap'], ['botella_cristal', 'vid'], ['botella_plastico', 'env'], ['caja', 'pap'], ['tarro', 'vid'], ['brik', 'env'], ['carta', 'pap']], nombres: { botella_plastico: 'botella de plástico', botella_cristal: 'botella de cristal', tarro: 'tarro de cristal', caja: 'caja de cartón', yogur: 'vaso de yogur', bolsa: 'bolsa de plástico', brik: 'brik de leche' }, enunciado: '*Recicla*: lleva cada cosa a su contenedor.' }] },
      { linea: 'la brisa de una playa limpia', pasos: [
        { tarros: [{ id: 'env', texto: 'Envases', color: 'amarillo' }, { id: 'pap', texto: 'Papel y cartón', color: 'azul' }, { id: 'vid', texto: 'Vidrio', color: 'verde' }], cosas: [['yogur', 'env'], ['tarro', 'vid'], ['carta', 'pap'], ['lata', 'env'], ['botella_cristal', 'vid'], ['periodico', 'pap'], ['bolsa', 'env'], ['caja', 'pap']], nombres: { botella_plastico: 'botella de plástico', botella_cristal: 'botella de cristal', tarro: 'tarro de cristal', caja: 'caja de cartón', yogur: 'vaso de yogur', bolsa: 'bolsa de plástico', brik: 'brik de leche' }, enunciado: '*Recicla*: lleva cada cosa a su contenedor.' }] }] },
  luna: { mecanica: 'rueda', dibujo: 'amanecer', nombre: 'el amanecer',
    pistas: ['Fíjate en la pieza que ya está puesta y sigue la flecha.', 'Piensa en lo que haces cada día, desde que te despiertas.'],
    variantes: [
      { linea: 'un día entero', pasos: [
        { piezas: [{ d: 'amanecer', t: 'amanecer' }, { d: 'sol', t: 'mediodía' }, { d: 'atardecer', t: 'atardecer' }, { d: 'luna', t: 'noche' }], fija: 0, enunciado: '*Ordena* las partes del día.', pistas: ['Al amanecer sale el sol. ¿Cuándo está más alto?', 'Al atardecer, el sol se esconde y después llega la noche.'] },
        { piezas: [{ d: 'leche', t: 'desayuno' }, { d: 'caldo', t: 'comida' }, { d: 'bocadillo', t: 'merienda' }, { d: 'huevo_frito', t: 'cena' }], fija: 0, enunciado: '*Ordena* lo que comemos en un día.' }] },
      { linea: 'un día entero', pasos: [
        { piezas: [{ d: 'sol', t: 'mediodía' }, { d: 'atardecer', t: 'atardecer' }, { d: 'luna', t: 'noche' }, { d: 'amanecer', t: 'amanecer' }], fija: 0, enunciado: '*Ordena* las partes del día.', pistas: ['A mediodía, el sol está muy alto. ¿Qué pasa después?', 'La noche termina cuando sale el sol.'] },
        { piezas: [{ t: 'viernes' }, { t: 'sábado' }, { t: 'domingo' }, { t: 'lunes' }], fija: 0, ciclo: false, enunciado: '*Ordena* los días, desde el *viernes*.', pistas: ['El fin de semana son dos días.', 'El lunes se vuelve al cole.'] }] }] }
};
// what the toad says for each precise mistake of a mechanic, and `como`: how it is played, shown only the first time (a string, or one per mode)
EP.datos.avisos = Object.assign(EP.datos.avisos || {}, {
  buscar: { como: { estante: 'Toca lo que buscas. Puedes mover la estantería.', baldas: 'Toca lo que buscas.', jardin: 'Toca lo que buscas.', agua: 'Lleva una cosa al agua.', mar: 'Toca los animales.' }, faltan: 'Vas bien, pero todavía te falta algo.', hunde: 'Se hunde. ¡Prueba con otra cosa!', flota: '¡Flota!' },
  tarros: { como: 'Lleva cada cosa a su sitio.' },
  rueda: { como: 'Lleva cada pieza a su sitio.' },
  montar: { como: { piezas: 'Lleva cada pieza a su hueco.', nombres: 'Lleva cada nombre a su parte.', pistas: 'Toca la parte que dice la frase.' }, pieza: 'Esa pieza no va ahí. Mira la forma del hueco.' },
  plano: { como: { ruta: 'Toca la casilla de al lado para avanzar.', ir: 'Toca la casilla de al lado para avanzar.', tocar: 'Toca una casilla.', corto: 'Toca el color del camino.' }, aqui: 'Aquí es', atras: 'Un paso atrás',
    llegada: 'Por ahí no es. Vuelve a la salida y cuenta los pasos.', llegada_ir: 'Por ahí no es. Lee otra vez adónde hay que ir.', agua: 'El río no se puede cruzar nadando. Busca el puente.', bosque: '¡Eso es el bosque! Busca otro camino.', largo: 'Por ahí también se llega, pero hay un camino con menos pasos.' }
});
})();
