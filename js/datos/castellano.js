(() => {
window.EP = window.EP || {}; EP.datos = EP.datos || {};
// letras:   {texto con {hueco}, fichas, dibujo?}            coser:  {modo:'orden', palabras, tambien?} | {modo:'signos', frase, signo}
// tijeras:  {palabra, silabas, dibujo?, escondida?}          pescar: {buenas, malas}
// quien:    {tipo, candidatos (la primera es la buena), senas:[{texto, cumple:[[rasgo, op, valor],...]}]}
//   monstruo: [ojos, gorro, cuernos, cola, bufanda]          casa:   [puerta r|c, ventanas, chimenea, humo, estrella, tejado liso|rayas, gato]
EP.datos.castellano = {
  // ---------------------------------------------------------------- OTOÑO
  hipo: { mecanica: 'letras', dibujo: 'campanilla', nombre: 'la campanilla',
    pistas: ['Mira qué letra viene *después* del hueco.', 'Delante de *p* y de *b* siempre se escribe *m*.'],
    variantes: [
      { linea: 'una campanilla', pasos: [
        { texto: 'una ca{m}panilla', fichas: ['m', 'n'], enunciado: '*Falta una letra.* ¿Cuál es?' },
        { texto: 'Crece a la so{m}bra, lejos del vie{n}to.', fichas: ['m', 'n'], enunciado: '*Faltan dos letras.* ¿Cuáles son?' }] },
      { linea: 'una bombilla', dibujo: 'bombilla', nombre: 'la bombilla', pasos: [
        { texto: 'una bo{m}billa', fichas: ['m', 'n'], enunciado: '*Falta una letra.* ¿Cuál es?' },
        { texto: 'Alu{m}bra la casa en i{n}vierno.', fichas: ['m', 'n'], enunciado: '*Faltan dos letras.* ¿Cuáles son?' }] }] },
  luz: { mecanica: 'tijeras', dibujo: 'calabaza', nombre: 'los trocitos de calabaza',
    pistas: ['Di la palabra despacio y da una palmada en cada sílaba.', 'En cada sílaba hay siempre alguna vocal.'],
    variantes: [
      { linea: 'una calabaza en trocitos', pasos: [
        { palabra: 'seta', silabas: ['se', 'ta'], dibujo: 'seta', enunciado: 'Corta la palabra en *sílabas*.' },
        { palabra: 'castaña', silabas: ['cas', 'ta', 'ña'], dibujo: 'castana', enunciado: 'Corta la palabra en *sílabas*.' },
        { palabra: 'calabaza', silabas: ['ca', 'la', 'ba', 'za'], dibujo: 'calabaza', enunciado: 'Corta la palabra en *sílabas*.' }] },
      { linea: 'un caramelo en trocitos', dibujo: 'caramelo', nombre: 'los trocitos de caramelo', pasos: [
        { palabra: 'luna', silabas: ['lu', 'na'], dibujo: 'luna', enunciado: 'Corta la palabra en *sílabas*.' },
        { palabra: 'manzana', silabas: ['man', 'za', 'na'], dibujo: 'manzana', enunciado: 'Corta la palabra en *sílabas*.' },
        { palabra: 'caramelo', silabas: ['ca', 'ra', 'me', 'lo'], dibujo: 'caramelo', enunciado: 'Corta la palabra en *sílabas*.' }] }] },
  prisa: { mecanica: 'coser', dibujo: 'cinta', nombre: 'la cinta',
    pistas: ['La primera palabra empieza con *mayúscula*. La última lleva el *punto*.', 'Primero, ¿quién? Después, ¿qué hace?'],
    variantes: [
      { linea: 'una cinta con palabras', pasos: [
        { modo: 'orden', palabras: ['El', 'caracol', 'va', 'a', 'la', 'fiesta.'], enunciado: '*Cose* las palabras en orden.' },
        { modo: 'orden', palabras: ['Las', 'hojas', 'caen', 'del', 'árbol.'], enunciado: '*Cose* las palabras en orden.' },
        { modo: 'orden', palabras: ['Mi', 'amigo', 'tiene', 'mucha', 'prisa.'], enunciado: '*Cose* las palabras en orden.' }] },
      { linea: 'una cinta con palabras', pasos: [
        { modo: 'orden', palabras: ['La', 'luna', 'sale', 'por', 'la', 'noche.'], enunciado: '*Cose* las palabras en orden.' },
        { modo: 'orden', palabras: ['El', 'conejo', 'salta', 'en', 'el', 'bosque.'], enunciado: '*Cose* las palabras en orden.' },
        { modo: 'orden', palabras: ['Rayo', 'busca', 'el', 'camino', 'más', 'corto.'], enunciado: '*Cose* las palabras en orden.' }] }] },
  voz: { mecanica: 'pescar', dibujo: 'palabra', nombre: 'las palabras',
    pistas: ['Lee cada palabra despacio antes de tocarla.', 'Prueba la palabra en una frase. ¿Suena bien?'],
    variantes: [
      { linea: 'un puñado de palabras', pasos: [
        { buenas: ['búhos', 'nueces', 'hojas'], malas: ['rama', 'castaña', 'nido'], enunciado: '*Pesca* las palabras que nombran *más de una cosa*.', pistas: ['¿Cuántas cosas hay? Piensa si es una o si son varias.', 'Prueba a decir *muchos* o *muchas* delante.'] },
        { buenas: ['luna', 'escoba', 'noche'], malas: ['caldero', 'sapo', 'libro'], enunciado: '*Pesca* las palabras que van con *la*.', pistas: ['Di *la* delante de cada palabra. ¿Suena bien?', 'Prueba también con *el*. Solo una de las dos suena bien.'] }] },
      { linea: 'un puñado de palabras', pasos: [
        { buenas: ['ratones', 'setas', 'luces'], malas: ['árbol', 'nube', 'bosque'], enunciado: '*Pesca* las palabras que nombran *más de una cosa*.', pistas: ['¿Cuántas cosas hay? Piensa si es una o si son varias.', 'Prueba a decir *muchos* o *muchas* delante.'] },
        { buenas: ['sol', 'puente', 'sombrero'], malas: ['flor', 'noche', 'bruja'], enunciado: '*Pesca* las palabras que van con *el*.', pistas: ['Di *el* delante de cada palabra. ¿Suena bien?', 'Prueba también con *la*. Solo una de las dos suena bien.'] }] }] },
  abrazos: { mecanica: 'quien', dibujo: 'pelo', nombre: 'el pelo de monstruo',
    pistas: ['Lee solo la primera frase y da la vuelta a los que no la cumplen.', 'Ahora haz lo mismo con la frase siguiente.'],
    variantes: [
      { linea: 'un pelo de monstruo bueno', pasos: [
        { tipo: 'monstruo', candidatos: [[2,1,0,1,0],[2,1,1,0,0],[1,1,0,1,0],[3,1,0,0,1],[2,0,0,1,1],[2,0,1,0,0]], enunciado: '¿Quién es el monstruo bueno?',
          senas: [{ texto: 'Tiene *dos ojos*.', cumple: [['ojos', '=', 2]] }, { texto: 'Lleva *gorro*.', cumple: [['gorro', '=', 1]] }, { texto: '*No* tiene cuernos.', cumple: [['cuernos', '=', 0]] }] },
        { tipo: 'monstruo', candidatos: [[1,0,1,1,1],[1,1,0,1,0],[1,0,0,0,1],[2,0,1,1,1],[3,0,0,1,1],[1,1,1,0,0]], enunciado: '¿Y su mejor amigo?',
          senas: [{ texto: 'Tiene *un solo ojo*.', cumple: [['ojos', '=', 1]] }, { texto: 'Tiene *cola*.', cumple: [['cola', '=', 1]] }, { texto: 'Lleva *bufanda*.', cumple: [['bufanda', '=', 1]] }] }] },
      { linea: 'un pelo de monstruo bueno', pasos: [
        { tipo: 'monstruo', candidatos: [[3,0,1,1,0],[3,0,1,0,1],[3,1,0,1,0],[2,0,1,0,0],[1,0,1,1,0],[3,0,0,0,1]], enunciado: '¿Quién es el monstruo bueno?',
          senas: [{ texto: 'Tiene *tres ojos*.', cumple: [['ojos', '=', 3]] }, { texto: 'Tiene *cuernos*.', cumple: [['cuernos', '=', 1]] }, { texto: '*No* lleva bufanda.', cumple: [['bufanda', '=', 0]] }] },
        { tipo: 'monstruo', candidatos: [[2,1,0,0,1],[2,1,1,1,0],[2,0,0,0,1],[1,1,0,0,0],[3,1,0,0,1],[2,0,1,1,0]], enunciado: '¿Y su mejor amigo?',
          senas: [{ texto: 'Tiene *dos ojos*.', cumple: [['ojos', '=', 2]] }, { texto: '*No* tiene cola.', cumple: [['cola', '=', 0]] }, { texto: 'Lleva *gorro*.', cumple: [['gorro', '=', 1]] }] }] }] },
  // ---------------------------------------------------------------- INVIERNO
  calor: { mecanica: 'letras', dibujo: 'taza', nombre: 'la taza caliente',
    pistas: ['Con *a*, *o* y *u* se escribe *c*: casa, cosa, cuna.', 'Con *e* y con *i* se escribe *qu*: quemar, quince.'],
    variantes: [
      { linea: 'una taza de caldo', pasos: [
        { texto: 'una taza de {c}aldo', fichas: ['c', 'qu'], dibujo: 'caldo', enunciado: '*¿c* o *qu?* Elige lo que falta.' },
        { texto: 'con un poco de mante{qu}illa', fichas: ['c', 'qu'], dibujo: 'mantequilla', enunciado: '*¿c* o *qu?* Elige lo que falta.' },
        { texto: 'y un trocito de {qu}eso', fichas: ['c', 'qu'], dibujo: 'queso', enunciado: '*¿c* o *qu?* Elige lo que falta.' }] },
      { linea: 'una taza de cacao', pasos: [
        { texto: 'una taza de {c}acao', fichas: ['c', 'qu'], dibujo: 'taza', enunciado: '*¿c* o *qu?* Elige lo que falta.' },
        { texto: 'con miel y {c}anela', fichas: ['c', 'qu'], dibujo: 'miel', enunciado: '*¿c* o *qu?* Elige lo que falta.' },
        { texto: 'y una galleta pe{qu}eña', fichas: ['c', 'qu'], dibujo: 'galleta', enunciado: '*¿c* o *qu?* Elige lo que falta.' }] }] },
  hilo: { mecanica: 'coser', dibujo: 'interrogacion', nombre: 'la pregunta',
    pistas: ['Las preguntas empiezan con *¿* y terminan con *?*.', 'Los gritos de alegría o de sorpresa empiezan con *¡* y terminan con *!*.'],
    variantes: [
      { linea: 'una pregunta bien cosida', pasos: [
        { modo: 'orden', palabras: ['¿Dónde', 'está', 'mi', 'hilo', 'de', 'plata?'], enunciado: '*Cose* la pregunta en orden.' },
        { modo: 'orden', palabras: ['¿Quién', 'ha', 'roto', 'la', 'tela?'], enunciado: '*Cose* la pregunta en orden.' },
        { modo: 'orden', palabras: ['¡Qué', 'nudo', 'tan', 'grande!'], enunciado: '*Cose* las palabras. ¡Hilaria se sorprende!' }] },
      { linea: 'una pregunta bien cosida', pasos: [
        { modo: 'orden', palabras: ['¿Me', 'dejas', 'tu', 'aguja?'], enunciado: '*Cose* la pregunta en orden.' },
        { modo: 'orden', palabras: ['¿Cuántas', 'patas', 'tiene', 'una', 'araña?'], enunciado: '*Cose* la pregunta en orden.' },
        { modo: 'orden', palabras: ['¡Qué', 'tela', 'tan', 'bonita!'], enunciado: '*Cose* las palabras. ¡Hilaria se sorprende!' }] }] },
  mareo: { mecanica: 'quien', dibujo: 'llave', nombre: 'la llave',
    pistas: ['Lee solo la primera frase y da la vuelta a las que no la cumplen.', 'Ahora haz lo mismo con la frase siguiente.'],
    variantes: [
      { linea: 'la llave de su casa', pasos: [
        { tipo: 'casa', candidatos: [['r',2,1,1,0,'liso',0],['r',2,1,0,0,'liso',0],['r',1,1,1,0,'liso',0],['c',2,1,1,0,'liso',0],['r',3,1,1,0,'liso',0],['c',2,0,0,0,'liso',0]], enunciado: '¿Cuál es la casa de Ovidio?',
          senas: [{ texto: 'La puerta es *redonda*.', cumple: [['puerta', '=', 'r']] }, { texto: 'Tiene *dos ventanas*.', cumple: [['ventanas', '=', 2]] }, { texto: '*Sale humo* de la chimenea.', cumple: [['humo', '=', 1]] }] },
        { tipo: 'casa', candidatos: [['c',3,0,0,1,'liso',0],['r',2,0,0,1,'liso',0],['c',3,1,1,1,'liso',0],['r',3,0,0,0,'liso',0],['c',1,0,0,1,'liso',0],['r',3,1,0,0,'liso',0]], enunciado: '¿Y la casa de su abuela?',
          senas: [{ texto: '*No* tiene chimenea.', cumple: [['chimenea', '=', 0]] }, { texto: 'Hay una *estrella* en la puerta.', cumple: [['estrella', '=', 1]] }, { texto: 'Tiene *más de dos* ventanas.', cumple: [['ventanas', '>', 2]] }] }] },
      { linea: 'la llave de su casa', pasos: [
        { tipo: 'casa', candidatos: [['c',3,1,0,0,'liso',0],['c',3,1,1,0,'liso',0],['r',3,1,0,0,'liso',0],['c',2,0,0,0,'liso',0],['c',1,1,0,0,'liso',0],['r',3,0,0,0,'liso',0]], enunciado: '¿Cuál es la casa de Ovidio?',
          senas: [{ texto: 'La puerta es *cuadrada*.', cumple: [['puerta', '=', 'c']] }, { texto: 'Tiene *tres ventanas*.', cumple: [['ventanas', '=', 3]] }, { texto: '*No* sale humo.', cumple: [['humo', '=', 0]] }] },
        { tipo: 'casa', candidatos: [['r',2,1,0,0,'liso',1],['c',3,1,0,0,'liso',1],['r',2,1,1,0,'liso',0],['c',1,0,0,0,'liso',1],['c',2,0,0,0,'liso',0],['r',3,1,1,0,'liso',0]], enunciado: '¿Y la casa de su abuela?',
          senas: [{ texto: 'Tiene *chimenea*.', cumple: [['chimenea', '=', 1]] }, { texto: 'Hay un *gato* en el tejado.', cumple: [['gato', '=', 1]] }, { texto: 'Tiene *menos de tres* ventanas.', cumple: [['ventanas', '<', 3]] }] }] }] },
  huesos: { mecanica: 'tijeras', dibujo: 'chocolate', nombre: 'los trocitos de chocolate',
    pistas: ['Di la palabra despacio y da una palmada en cada sílaba.', 'Las letras *ch* y *ll* no se separan nunca.'],
    variantes: [
      { linea: 'chocolate en trocitos', pasos: [
        { palabra: 'bufanda', silabas: ['bu', 'fan', 'da'], dibujo: 'bufanda', enunciado: 'Corta la palabra en *sílabas*.' },
        { palabra: 'estrella', silabas: ['es', 'tre', 'lla'], dibujo: 'estrella', enunciado: 'Corta la palabra en *sílabas*.' },
        { palabra: 'chocolate', silabas: ['cho', 'co', 'la', 'te'], dibujo: 'chocolate', enunciado: 'Corta la palabra en *sílabas*.' }] },
      { linea: 'mantequilla en trocitos', dibujo: 'mantequilla', nombre: 'los trocitos de mantequilla', pasos: [
        { palabra: 'galleta', silabas: ['ga', 'lle', 'ta'], dibujo: 'galleta', enunciado: 'Corta la palabra en *sílabas*.' },
        { palabra: 'cuchara', silabas: ['cu', 'cha', 'ra'], dibujo: 'cuchara', enunciado: 'Corta la palabra en *sílabas*.' },
        { palabra: 'mantequilla', silabas: ['man', 'te', 'qui', 'lla'], dibujo: 'mantequilla', enunciado: 'Corta la palabra en *sílabas*.' }] }] },
  barriga: { mecanica: 'pescar', dibujo: 'palabra', nombre: 'las palabras suaves',
    pistas: ['Busca palabras que digan *cómo es*: su color, su tamaño, su forma…', 'Hay palabras que son cosas o acciones. Esas no sirven.'],
    variantes: [
      { linea: 'tres palabras suaves', pasos: [
        { buenas: ['blanca', 'fría', 'blanda'], malas: ['trineo', 'esquiar', 'guante'], enunciado: '*Pesca* las palabras que dicen *cómo es la nieve*.', pistas: ['Prueba así: «La nieve es…». ¿Suena bien?', 'Hay palabras que son cosas o acciones. Esas no sirven.'] },
        { buenas: ['negro', 'redondo', 'pesado'], malas: ['cuchara', 'remover', 'fuego'], enunciado: '*Pesca* las palabras que dicen *cómo es el caldero*.', pistas: ['Prueba así: «El caldero es…». ¿Suena bien?', 'Hay palabras que son cosas o acciones. Esas no sirven.'] }] },
      { linea: 'tres palabras suaves', pasos: [
        { buenas: ['amarillo', 'ácido', 'pequeño'], malas: ['zumo', 'exprimir', 'árbol'], enunciado: '*Pesca* las palabras que dicen *cómo es el limón*.', pistas: ['Prueba así: «El limón es…». ¿Suena bien?', 'Hay palabras que son cosas o acciones. Esas no sirven.'] },
        { buenas: ['ligera', 'suave', 'fina'], malas: ['pájaro', 'volar', 'nido'], enunciado: '*Pesca* las palabras que dicen *cómo es la pluma*.', pistas: ['Prueba así: «La pluma es…». ¿Suena bien?', 'Hay palabras que son cosas o acciones. Esas no sirven.'] }] }] },
  // ---------------------------------------------------------------- PRIMAVERA
  fuego: { mecanica: 'letras', dibujo: 'guindilla', nombre: 'la salsa picante',
    pistas: ['Di la palabra en voz baja. ¿La *r* suena fuerte o suave?', 'Entre dos vocales, si suena fuerte se escribe *rr*: perro. Si suena suave, *r*: pera.'],
    variantes: [
      { linea: 'un chorro de salsa picante', pasos: [
        { texto: 'un cho{rr}o de salsa picante', fichas: ['r', 'rr'], dibujo: 'guindilla', enunciado: '*¿r* o *rr?* Elige lo que falta.' },
        { texto: 'una cucha{r}ada de pimienta', fichas: ['r', 'rr'], dibujo: 'cuchara', enunciado: '*¿r* o *rr?* Elige lo que falta.' },
        { texto: 'y un poco de a{rr}oz tostado', fichas: ['r', 'rr'], dibujo: 'arroz', enunciado: '*¿r* o *rr?* Elige lo que falta.' }] },
      { linea: 'una torre de brasas', dibujo: 'fuego', nombre: 'las brasas', pasos: [
        { texto: 'una to{rr}e de brasas', fichas: ['r', 'rr'], dibujo: 'fuego', enunciado: '*¿r* o *rr?* Elige lo que falta.' },
        { texto: 'un pu{r}é de guindillas', fichas: ['r', 'rr'], dibujo: 'guindilla', enunciado: '*¿r* o *rr?* Elige lo que falta.' },
        { texto: 'y un poco de ba{rr}o caliente', fichas: ['r', 'rr'], dibujo: 'tierra', enunciado: '*¿r* o *rr?* Elige lo que falta.' }] }] },
  estornudos: { mecanica: 'pescar', dibujo: 'palabra', nombre: 'las palabras que se mueven',
    pistas: ['Busca *acciones*: cosas que se hacen.', 'Hay palabras que son cosas o que dicen cómo es algo. Esas no sirven.'],
    variantes: [
      { linea: 'tres palabras que se mueven', pasos: [
        { buenas: ['salta', 'trepa', 'corre'], malas: ['bigote', 'suave', 'tejado'], enunciado: '*Pesca* las palabras que dicen *qué hace la gata*.' },
        { buenas: ['sopla', 'silba', 'empuja'], malas: ['nube', 'fuerte', 'hoja'], enunciado: '*Pesca* las palabras que dicen *qué hace el viento*.' }] },
      { linea: 'tres palabras que se mueven', pasos: [
        { buenas: ['vuela', 'canta', 'picotea'], malas: ['pluma', 'pequeño', 'rama'], enunciado: '*Pesca* las palabras que dicen *qué hace el pájaro*.' },
        { buenas: ['cae', 'moja', 'suena'], malas: ['charco', 'mojada', 'nube'], enunciado: '*Pesca* las palabras que dicen *qué hace la lluvia*.' }] }] },
  huerto: { mecanica: 'coser', dibujo: 'cartel', nombre: 'el cartel',
    pistas: ['Busca la *mayúscula* para empezar y el *punto* para terminar.', 'Lee en voz baja lo que llevas cosido. ¿Qué palabra sigue?'],
    variantes: [
      { linea: 'un cartel para el huerto', pasos: [
        { modo: 'orden', palabras: ['Las', 'abejas', 'llevan', 'polen', 'a', 'la', 'colmena.'], enunciado: '*Cose* las palabras en orden.' },
        { modo: 'orden', palabras: ['Riego', 'las', 'plantas', 'porque', 'tienen', 'sed.'], tambien: [['Riego', 'porque', 'las', 'plantas', 'tienen', 'sed.']], enunciado: '*Cose* las palabras en orden.' },
        { modo: 'orden', palabras: ['Cuando', 'llueve,', 'salen', 'los', 'caracoles.'], enunciado: '*Cose* las palabras. ¡Ojo con la coma!' }] },
      { linea: 'un cartel para el huerto', pasos: [
        { modo: 'orden', palabras: ['No', 'pises', 'las', 'flores', 'del', 'huerto.'], enunciado: '*Cose* las palabras en orden.' },
        { modo: 'orden', palabras: ['Las', 'lombrices', 'viven', 'debajo', 'de', 'la', 'tierra.'], enunciado: '*Cose* las palabras en orden.' },
        { modo: 'orden', palabras: ['Si', 'no', 'llueve,', 'riego', 'el', 'huerto.'], enunciado: '*Cose* las palabras. ¡Ojo con la coma!' }] }] },
  memoria: { mecanica: 'quien', dibujo: 'retrato', nombre: 'el retrato',
    pistas: ['Hay frases con dos pistas. Compruébalas una a una.', 'Da la vuelta a los que no cumplen la primera frase y pasa a la siguiente.'],
    variantes: [
      { linea: 'el retrato de un amigo', pasos: [
        { tipo: 'monstruo', candidatos: [[3,0,0,1,0],[3,0,1,1,0],[3,1,0,1,1],[2,0,0,1,0],[3,0,0,0,1],[1,0,0,1,1]], enunciado: '¿Quién es el amigo de Botón?',
          senas: [{ texto: 'Tiene *más de dos* ojos.', cumple: [['ojos', '>', 2]] }, { texto: '*No* lleva gorro.', cumple: [['gorro', '=', 0]] }, { texto: 'Tiene *cola*, pero *no* tiene cuernos.', cumple: [['cola', '=', 1], ['cuernos', '=', 0]] }] },
        { tipo: 'monstruo', candidatos: [[2,1,0,0,1],[2,1,0,1,1],[3,1,0,0,1],[1,1,0,0,0],[2,0,1,0,1],[1,0,1,0,0]], enunciado: '¿Y quién jugaba con ellos?',
          senas: [{ texto: 'Lleva *gorro y bufanda*.', cumple: [['gorro', '=', 1], ['bufanda', '=', 1]] }, { texto: '*No* tiene cola.', cumple: [['cola', '=', 0]] }, { texto: 'Tiene *menos de tres* ojos.', cumple: [['ojos', '<', 3]] }] }] },
      { linea: 'el retrato de un amigo', pasos: [
        { tipo: 'monstruo', candidatos: [[2,0,1,1,0],[1,0,1,1,0],[3,0,1,1,1],[2,1,1,0,0],[2,1,0,1,0],[3,0,1,0,0]], enunciado: '¿Quién es el amigo de Botón?',
          senas: [{ texto: 'Tiene *cuernos y cola*.', cumple: [['cuernos', '=', 1], ['cola', '=', 1]] }, { texto: '*No* lleva bufanda.', cumple: [['bufanda', '=', 0]] }, { texto: 'Tiene *más de un* ojo.', cumple: [['ojos', '>', 1]] }] },
        { tipo: 'monstruo', candidatos: [[3,0,0,1,0],[3,1,0,0,0],[3,0,1,1,0],[3,0,0,0,1],[2,0,0,1,0],[1,0,1,0,0]], enunciado: '¿Y quién jugaba con ellos?',
          senas: [{ texto: '*No* lleva gorro *ni* bufanda.', cumple: [['gorro', '=', 0], ['bufanda', '=', 0]] }, { texto: 'Tiene *tres ojos*.', cumple: [['ojos', '=', 3]] }, { texto: '*No* tiene cuernos.', cumple: [['cuernos', '=', 0]] }] }] }] },
  arcoiris: { mecanica: 'tijeras', dibujo: 'paraguas', nombre: 'los trocitos de paraguas',
    pistas: ['Di la palabra despacio y da una palmada en cada sílaba.', 'En cada sílaba hay alguna vocal. A veces hay dos juntas, como en *agua*.'],
    variantes: [
      { linea: 'un paraguas en trocitos', pasos: [
        { palabra: 'mariposa', silabas: ['ma', 'ri', 'po', 'sa'], dibujo: 'mariposa', enunciado: 'Corta la palabra en *sílabas*.' },
        { palabra: 'paraguas', silabas: ['pa', 'ra', 'guas'], dibujo: 'paraguas', enunciado: 'Corta la palabra en *sílabas*.' },
        { palabra: 'zapato', silabas: ['za', 'pa', 'to'], dibujo: 'zapato', enunciado: 'Corta la palabra en *sílabas*.', escondida: { enunciado: 'Quita una sílaba. ¡Aparece *un animal*!', quitar: 0, queda: 'pato', dibujo: 'pato', pistas: ['Tapa una sílaba con el dedo y lee las otras dos.', 'Prueba a tapar la primera, la de en medio y la última.'] } }] },
      { linea: 'una escalera en trocitos', dibujo: 'escalera', nombre: 'los trocitos de escalera', pasos: [
        { palabra: 'tortuga', silabas: ['tor', 'tu', 'ga'], dibujo: 'tortuga', enunciado: 'Corta la palabra en *sílabas*.' },
        { palabra: 'escalera', silabas: ['es', 'ca', 'le', 'ra'], dibujo: 'escalera', enunciado: 'Corta la palabra en *sílabas*.' },
        { palabra: 'repollo', silabas: ['re', 'po', 'llo'], dibujo: 'repollo', enunciado: 'Corta la palabra en *sílabas*.', escondida: { enunciado: 'Quita una sílaba. ¡Aparece *un animal*!', quitar: 0, queda: 'pollo', dibujo: 'pollo', pistas: ['Tapa una sílaba con el dedo y lee las otras dos.', 'Prueba a tapar la primera, la de en medio y la última.'] } }] }] },
  // ---------------------------------------------------------------- VERANO
  flotar: { mecanica: 'tijeras', dibujo: 'flotador', nombre: 'los trocitos de flotador',
    pistas: ['Di la palabra despacio y da una palmada en cada sílaba.', '*fl*, *br* y *gr* van siempre juntas: flor, brazo, grillo.'],
    variantes: [
      { linea: 'un flotador en trocitos', pasos: [
        { palabra: 'flotador', silabas: ['flo', 'ta', 'dor'], dibujo: 'flotador', enunciado: 'Corta la palabra en *sílabas*.' },
        { palabra: 'sombrilla', silabas: ['som', 'bri', 'lla'], dibujo: 'sombrilla', enunciado: 'Corta la palabra en *sílabas*.' },
        { palabra: 'cangrejo', silabas: ['can', 'gre', 'jo'], dibujo: 'cangrejo', enunciado: 'Corta la palabra en *sílabas*.' }] },
      { linea: 'un salvavidas en trocitos', nombre: 'los trocitos de salvavidas', pistas: ['Di la palabra despacio y da una palmada en cada sílaba.', 'En cada sílaba hay siempre alguna vocal.'], pasos: [
        { palabra: 'palmera', silabas: ['pal', 'me', 'ra'], dibujo: 'palmera', enunciado: 'Corta la palabra en *sílabas*.' },
        { palabra: 'tiburón', silabas: ['ti', 'bu', 'rón'], dibujo: 'tiburon', enunciado: 'Corta la palabra en *sílabas*.' },
        { palabra: 'salvavidas', silabas: ['sal', 'va', 'vi', 'das'], dibujo: 'flotador', enunciado: 'Corta la palabra en *sílabas*.' }] }] },
  sombra: { mecanica: 'pescar', dibujo: 'palabra', nombre: 'las palabras parecidas',
    pistas: ['Cambia una palabra por otra en la misma frase. ¿Dice casi lo mismo?', 'Las palabras *contrarias* dicen justo lo opuesto: día y noche, frío y calor.'],
    variantes: [
      { linea: 'unas palabras parecidas', pasos: [
        { buenas: ['alegre', 'feliz'], malas: ['triste', 'cansado', 'lento'], enunciado: '*Pesca* las que dicen *casi lo mismo* que *contento*.' },
        { buenas: ['bello', 'hermoso', 'precioso'], malas: ['feo', 'alto', 'áspero'], enunciado: '*Pesca* las que dicen *casi lo mismo* que *bonito*.' },
        { buenas: ['claro', 'luminoso'], malas: ['negro', 'largo', 'frío'], enunciado: '*Pesca* las que dicen *lo contrario* de *oscuro*.' }] },
      { linea: 'unas palabras parecidas', pasos: [
        { buenas: ['diminuto', 'chiquitito'], malas: ['enorme', 'gordo', 'lejano'], enunciado: '*Pesca* las que dicen *casi lo mismo* que *pequeño*.' },
        { buenas: ['enojado', 'furioso'], malas: ['contento', 'sentado', 'dormido'], enunciado: '*Pesca* las que dicen *casi lo mismo* que *enfadado*.' },
        { buenas: ['silencioso', 'callado'], malas: ['molesto', 'fuerte', 'largo'], enunciado: '*Pesca* las que dicen *lo contrario* de *ruidoso*.' }] }] },
  color: { mecanica: 'quien', dibujo: 'farol', nombre: 'el farol de feria',
    pistas: ['Hay frases con dos pistas. Compruébalas una a una.', 'Da la vuelta a las casas que no cumplen la primera frase y pasa a la siguiente.'],
    variantes: [
      { linea: 'un farol de feria', pasos: [
        { tipo: 'casa', candidatos: [['c',3,1,0,0,'rayas',0],['r',3,1,1,0,'rayas',0],['c',3,1,0,1,'rayas',1],['r',3,0,0,0,'liso',0],['c',2,0,0,1,'rayas',0],['r',1,1,1,0,'liso',1]], enunciado: '¿En qué casa está el farol?',
          senas: [{ texto: 'Tiene *tres ventanas*.', cumple: [['ventanas', '=', 3]] }, { texto: '*Ni* sale humo *ni* hay un gato en el tejado.', cumple: [['humo', '=', 0], ['gato', '=', 0]] }, { texto: 'El tejado tiene *rayas*.', cumple: [['tejado', '=', 'rayas']] }] },
        { tipo: 'casa', candidatos: [['r',2,0,0,0,'liso',1],['r',2,1,0,1,'liso',1],['c',2,0,0,0,'rayas',1],['r',3,1,1,0,'rayas',1],['r',1,0,0,0,'liso',0],['c',1,1,0,1,'liso',0]], enunciado: '¿Y dónde está la pintura?',
          senas: [{ texto: 'La puerta es *redonda*, pero *no* tiene estrella.', cumple: [['puerta', '=', 'r'], ['estrella', '=', 0]] }, { texto: 'Hay un *gato* en el tejado.', cumple: [['gato', '=', 1]] }, { texto: 'Tiene *menos de tres* ventanas.', cumple: [['ventanas', '<', 3]] }] }] },
      { linea: 'un farol de feria', pasos: [
        { tipo: 'casa', candidatos: [['c',1,1,0,1,'rayas',0],['r',1,0,0,1,'liso',1],['c',1,1,1,0,'rayas',0],['r',2,1,0,1,'liso',0],['c',3,0,0,1,'rayas',0],['r',1,0,0,0,'liso',1]], enunciado: '¿En qué casa está el farol?',
          senas: [{ texto: 'Tiene *una sola* ventana.', cumple: [['ventanas', '=', 1]] }, { texto: 'Hay una *estrella* en la puerta, pero *no* hay un gato en el tejado.', cumple: [['estrella', '=', 1], ['gato', '=', 0]] }] },
        { tipo: 'casa', candidatos: [['c',2,1,1,0,'liso',0],['r',2,1,1,0,'liso',1],['c',3,1,1,1,'rayas',0],['c',1,1,0,0,'liso',0],['r',3,0,0,1,'liso',0],['c',2,0,0,0,'rayas',1]], enunciado: '¿Y dónde está la pintura?',
          senas: [{ texto: 'El tejado *no* tiene rayas.', cumple: [['tejado', '=', 'liso']] }, { texto: '*Sale humo* de la chimenea.', cumple: [['humo', '=', 1]] }, { texto: 'La puerta *no* es redonda.', cumple: [['puerta', '=', 'c']] }] }] }] },
  helado: { mecanica: 'coser', dibujo: 'exclamacion', nombre: 'el grito de alegría',
    pistas: ['*¿?* es para preguntar. *¡!* es para gritar o sorprenderse.', 'Si solo cuenta algo, basta con un *punto* al final.'],
    variantes: [
      { linea: 'un grito de alegría', pasos: [
        { modo: 'signos', frase: 'Quieres un helado', signo: '¿?', enunciado: 'Chispa *pregunta* algo. *Cose* los signos.' },
        { modo: 'signos', frase: 'Qué rico está', signo: '¡!', enunciado: 'Ahora Chispa *grita de alegría*.' },
        { modo: 'signos', frase: 'Mi helado es de limón', signo: '.', enunciado: 'Ahora Chispa *cuenta* algo.' }] },
      { linea: 'un grito de alegría', pasos: [
        { modo: 'signos', frase: 'De qué sabor es', signo: '¿?', enunciado: 'Chispa *pregunta* algo. *Cose* los signos.' },
        { modo: 'signos', frase: 'Me gusta la fresa', signo: '.', enunciado: 'Ahora Chispa *cuenta* algo.' },
        { modo: 'signos', frase: 'Cuánta nata tiene', signo: '¡!', enunciado: 'Ahora Chispa *se sorprende*.' }] }] },
  luna: { mecanica: 'letras', dibujo: 'guirnalda', nombre: 'la guirnalda',
    pistas: ['Con *e* y con *i* se escribe *gu*, y la *u* no suena: guiso, juguete.', 'Si la *u* tiene que sonar, lleva dos puntitos: *ü*, como en vergüenza.'],
    variantes: [
      { linea: 'una guirnalda de estrellas', pasos: [
        { texto: 'una {gu}irnalda de estrellas', fichas: ['g', 'gu', 'gü'], dibujo: 'guirnalda', enunciado: '*¿g*, *gu* o *gü?* Elige lo que falta.' },
        { texto: 'una ho{gu}era pequeñita', fichas: ['g', 'gu', 'gü'], dibujo: 'fuego', enunciado: '*¿g*, *gu* o *gü?* Elige lo que falta.' },
        { texto: 'y una ci{gü}eña de papel', fichas: ['g', 'gu', 'gü'], dibujo: 'ciguena', enunciado: '*¿g*, *gu* o *gü?* Elige lo que falta.' }] },
      { linea: 'una guitarra de plata', dibujo: 'guitarra', nombre: 'la guitarra', pasos: [
        { texto: 'una {gu}itarra de plata', fichas: ['g', 'gu', 'gü'], dibujo: 'guitarra', enunciado: '*¿g*, *gu* o *gü?* Elige lo que falta.' },
        { texto: 'un {g}orro de fiesta', fichas: ['g', 'gu', 'gü'], dibujo: 'gorro_fiesta', enunciado: '*¿g*, *gu* o *gü?* Elige lo que falta.', pistas: ['Con *a*, *o* y *u* se escribe *g*: gato, gota, gusano.', 'Mira la letra que viene después del hueco.'] },
        { texto: 'y un pin{gü}ino de nieve', fichas: ['g', 'gu', 'gü'], dibujo: 'pinguino', enunciado: '*¿g*, *gu* o *gü?* Elige lo que falta.' }] }] }
};
// what the toad says for each precise mistake of a mechanic, and `como`: how it is played, shown only the first time (a string, or one per mode)
EP.datos.avisos = Object.assign(EP.datos.avisos || {}, {
  letras: { como: 'Toca lo que falta.' },
  coser: { como: { orden: 'Toca las palabras en orden.', signos: 'Toca los signos que faltan.' }, primera: 'La primera palabra empieza con *mayúscula*.', orden: 'Hasta ahí va bien. Mira qué palabra sigue.' },
  tijeras: { como: 'Lleva las tijeras a un hueco y tócalas para cortar.', corte: 'Por ahí no se separa. Dila despacio, con palmadas.', escondida: 'Así no aparece ningún animal. Prueba a quitar otra sílaba.' },
  pescar: { como: 'Toca las burbujas.' },
  quien: { como: { monstruo: 'Da la vuelta a los que *no* cumplen la pista.', casa: 'Da la vuelta a las que *no* cumplen la pista.' }, cumple_monstruo: 'Yo sí cumplo esa pista. Léela otra vez.', cumple_casa: 'Esta casa sí cumple la pista. Léela otra vez.' }
});
})();
