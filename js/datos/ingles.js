(() => {
window.EP = window.EP || {}; EP.datos = EP.datos || {};
// Every step has `en` (the sentence she must read, set in Almendra). The Spanish line above it is always the same: 'Lee la fórmula y haz lo que dice.'
// A hint may be a string or a page of the toad's dictionary: { dic: [[english, spanish], ...] }  (always with a few words that are NOT in the sentence).
// formula:   {cosas:[[dibujo, color|null, tam 'g'|'p'|null, how many on the table]], pide:[{dibujo, color?, tam?, n}] | [{de:[dibujos], n}]}
// pintar:    {cosas:[[id, dibujo, tam?]], botes:[color], cosa:id, color}
// colocar:   {cosa, muebles:[left to right], huecos:[[relation, index of mueble (, index)]], bien: index in huecos}
// monstruo:  {trae:[[parte, tam|null, color|null, n]]? (first step only; the monster keeps its parts from step to step), pide:{parte, n, tam?, color?}, piezas:[[parte, tam|null, color|null, n]]}
// deletrear: {palabra, dibujo, extra:[letters that are not in the word]}
const COLORES = { dic: [['blue', 'azul'], ['red', 'rojo'], ['yellow', 'amarillo'], ['green', 'verde'], ['one', '1'], ['two', '2'], ['three', '3'], ['four', '4']] };
const LUGARES = { dic: [['on', 'encima de'], ['in', 'dentro de'], ['under', 'debajo de'], ['next to', 'al lado de'], ['behind', 'detrás de'], ['in front of', 'delante de'], ['between', 'entre']] };
const CUERPO = { dic: [['eyes', 'ojos'], ['ears', 'orejas'], ['nose', 'nariz'], ['mouth', 'boca'], ['hair', 'pelo'], ['arms', 'brazos'], ['legs', 'piernas'], ['tail', 'cola']] };
const LETRAS = ['Mira la palabra, tápala y dila en voz baja. Después, escríbela.', 'Si no te acuerdas, toca *Mirar otra vez*. ¡Vale mirar!'];
EP.datos.ingles = {
  // ---------------------------------------------------------------- OTOÑO
  hipo: { mecanica: 'formula', dibujo: 'pluma', nombre: 'las plumas',
    pistas: ['*Add* quiere decir *añade*. Busca el número y el color.', COLORES],
    variantes: [
      { linea: 'three blue feathers', pasos: [
        { en: 'Add three blue feathers.', cosas: [['pluma', 'azul', null, 3], ['pluma', 'rojo', null, 2], ['pluma', 'amarillo', null, 2]], pide: [{ dibujo: 'pluma', color: 'azul', n: 3 }] },
        { en: 'Add one red feather and two yellow feathers.', cosas: [['pluma', 'azul', null, 2], ['pluma', 'rojo', null, 3], ['pluma', 'amarillo', null, 3]], pide: [{ dibujo: 'pluma', color: 'rojo', n: 1 }, { dibujo: 'pluma', color: 'amarillo', n: 2 }] }] },
      { linea: 'four yellow feathers', pasos: [
        { en: 'Add four yellow feathers.', cosas: [['pluma', 'azul', null, 2], ['pluma', 'rojo', null, 1], ['pluma', 'amarillo', null, 5]], pide: [{ dibujo: 'pluma', color: 'amarillo', n: 4 }] },
        { en: 'Add two blue feathers and one red feather.', cosas: [['pluma', 'azul', null, 3], ['pluma', 'rojo', null, 3], ['pluma', 'amarillo', null, 2]], pide: [{ dibujo: 'pluma', color: 'azul', n: 2 }, { dibujo: 'pluma', color: 'rojo', n: 1 }] }] }] },
  luz: { mecanica: 'pintar', dibujo: 'estrella', nombre: 'la estrella',
    pistas: ['*Paint* quiere decir *pinta*. La última palabra es el color.', { dic: [['yellow', 'amarillo'], ['orange', 'naranja'], ['purple', 'morado'], ['green', 'verde'], ['red', 'rojo'], ['star', 'estrella'], ['pumpkin', 'calabaza'], ['hat', 'sombrero']] }],
    variantes: [
      { linea: 'a big yellow star', pasos: [
        { en: 'Paint the star yellow.', cosas: [['estrella', 'estrella'], ['calabaza', 'calabaza'], ['sombrero', 'sombrero_bruja']], botes: ['morado', 'amarillo', 'verde', 'naranja'], cosa: 'estrella', color: 'amarillo' },
        { en: 'Paint the pumpkin orange.', cosas: [['estrella', 'estrella'], ['calabaza', 'calabaza'], ['sombrero', 'sombrero_bruja']], botes: ['morado', 'amarillo', 'verde', 'naranja'], cosa: 'calabaza', color: 'naranja' },
        { en: 'Paint the hat purple.', cosas: [['estrella', 'estrella'], ['calabaza', 'calabaza'], ['sombrero', 'sombrero_bruja']], botes: ['morado', 'amarillo', 'verde', 'naranja'], cosa: 'sombrero', color: 'morado' }] },
      { linea: 'a yellow moon', dibujo: 'luna', nombre: 'la luna de papel', pistas: ['*Paint* quiere decir *pinta*. La última palabra es el color.', { dic: [['yellow', 'amarillo'], ['red', 'rojo'], ['green', 'verde'], ['blue', 'azul'], ['moon', 'luna'], ['apple', 'manzana'], ['leaf', 'hoja'], ['star', 'estrella']] }], pasos: [
        { en: 'Paint the moon yellow.', cosas: [['manzana', 'manzana'], ['luna', 'luna'], ['hoja', 'hoja']], botes: ['rojo', 'verde', 'amarillo', 'azul'], cosa: 'luna', color: 'amarillo' },
        { en: 'Paint the apple red.', cosas: [['manzana', 'manzana'], ['luna', 'luna'], ['hoja', 'hoja']], botes: ['rojo', 'verde', 'amarillo', 'azul'], cosa: 'manzana', color: 'rojo' },
        { en: 'Paint the leaf green.', cosas: [['manzana', 'manzana'], ['luna', 'luna'], ['hoja', 'hoja']], botes: ['rojo', 'verde', 'amarillo', 'azul'], cosa: 'hoja', color: 'verde' }] }] },
  prisa: { mecanica: 'colocar', dibujo: 'pelota', nombre: 'la pelota',
    pistas: ['*Put* quiere decir *pon*. Busca la palabra que dice *dónde*.', LUGARES],
    variantes: [
      { linea: 'a ball on a box', pasos: [
        { en: 'Put the ball on the box.', cosa: 'pelota', muebles: ['caja', 'mesa'], huecos: [['next to', 0], ['on', 0], ['under', 1], ['on', 1]], bien: 1 },
        { en: 'Put the cat in the box.', cosa: 'gato', muebles: ['caja_abierta', 'silla'], huecos: [['in', 0], ['next to', 0], ['on', 1], ['under', 1]], bien: 0 },
        { en: 'Put the bag under the table.', cosa: 'mochila', muebles: ['silla', 'mesa'], huecos: [['on', 0], ['under', 0], ['on', 1], ['under', 1]], bien: 3 }] },
      { linea: 'a book on a chair', dibujo: 'libro', nombre: 'el libro', pasos: [
        { en: 'Put the book on the chair.', cosa: 'libro', muebles: ['silla', 'caja'], huecos: [['on', 0], ['under', 0], ['on', 1], ['next to', 1]], bien: 0 },
        { en: 'Put the apple in the box.', cosa: 'manzana', muebles: ['mesa', 'caja_abierta'], huecos: [['on', 0], ['under', 0], ['next to', 1], ['in', 1]], bien: 3 },
        { en: 'Put the dog under the table.', cosa: 'perro', muebles: ['mesa', 'silla'], huecos: [['on', 0], ['under', 0], ['on', 1], ['next to', 1]], bien: 1 }] }] },
  voz: { mecanica: 'deletrear', dibujo: 'gato', nombre: 'el maullido', pistas: LETRAS,
    variantes: [
      { linea: 'cat, hat, bat', pasos: [
        { palabra: 'cat', dibujo: 'gato', extra: ['o'] }, { palabra: 'hat', dibujo: 'sombrero_bruja', extra: ['e', 'n'] }, { palabra: 'bat', dibujo: 'murcielago', extra: ['d', 'i'] }] },
      { linea: 'dog, box, fox', dibujo: 'perro', nombre: 'el ladrido', pasos: [
        { palabra: 'dog', dibujo: 'perro', extra: ['a'] }, { palabra: 'box', dibujo: 'caja', extra: ['s', 'a'] }, { palabra: 'fox', dibujo: 'zorro', extra: ['v', 'i'] }] }] },
  abrazos: { mecanica: 'monstruo', dibujo: 'ojo', nombre: 'la mirada',
    pistas: ['*It has got* quiere decir *tiene*. Fíjate en el número.', CUERPO],
    variantes: [
      { linea: 'two big eyes', pasos: [
        { en: 'It has got two big eyes.', pide: { parte: 'ojo', n: 2, tam: 'g' }, piezas: [['ojo', 'g', null, 3], ['ojo', 'p', null, 3], ['nariz', 'g', null, 1]] },
        { en: 'It has got one mouth.', pide: { parte: 'boca', n: 1 }, piezas: [['boca', null, null, 2], ['nariz', 'g', null, 1], ['oreja', null, null, 2]] },
        { en: 'It has got two ears.', pide: { parte: 'oreja', n: 2 }, piezas: [['oreja', null, null, 3], ['brazo', null, null, 2], ['nariz', 'g', null, 1]] }] },
      { linea: 'one big eye', pasos: [
        { en: 'It has got one big eye.', pide: { parte: 'ojo', n: 1, tam: 'g' }, piezas: [['ojo', 'g', null, 2], ['ojo', 'p', null, 3], ['boca', null, null, 1]] },
        { en: 'It has got two arms.', pide: { parte: 'brazo', n: 2 }, piezas: [['brazo', null, null, 3], ['pierna', null, null, 2], ['oreja', null, null, 1]] },
        { en: 'It has got a hat.', pide: { parte: 'gorro', n: 1 }, piezas: [['gorro', null, null, 1], ['pelo', 'c', null, 1], ['cuerno', null, null, 2]] }] }] },
  // ---------------------------------------------------------------- INVIERNO
  calor: { mecanica: 'pintar', dibujo: 'bufanda', nombre: 'la bufanda',
    pistas: ['*Paint* quiere decir *pinta*. La última palabra es el color.', { dic: [['red', 'rojo'], ['blue', 'azul'], ['brown', 'marrón'], ['pink', 'rosa'], ['scarf', 'bufanda'], ['hat', 'gorro'], ['boots', 'botas'], ['gloves', 'guantes']] }],
    variantes: [
      { linea: 'a red scarf', pasos: [
        { en: 'Paint the scarf red.', cosas: [['botas', 'botas'], ['bufanda', 'bufanda'], ['gorro', 'gorro']], botes: ['azul', 'rosa', 'rojo', 'marron'], cosa: 'bufanda', color: 'rojo' },
        { en: 'Paint the hat blue.', cosas: [['botas', 'botas'], ['bufanda', 'bufanda'], ['gorro', 'gorro']], botes: ['azul', 'rosa', 'rojo', 'marron'], cosa: 'gorro', color: 'azul' },
        { en: 'Paint the boots brown.', cosas: [['botas', 'botas'], ['bufanda', 'bufanda'], ['gorro', 'gorro']], botes: ['azul', 'rosa', 'rojo', 'marron'], cosa: 'botas', color: 'marron' }] },
      { linea: 'green gloves', dibujo: 'guantes', nombre: 'los guantes', pistas: ['*Paint* quiere decir *pinta*. La última palabra es el color.', { dic: [['green', 'verde'], ['yellow', 'amarillo'], ['orange', 'naranja'], ['purple', 'morado'], ['gloves', 'guantes'], ['socks', 'calcetines'], ['coat', 'abrigo'], ['boots', 'botas']] }], pasos: [
        { en: 'Paint the gloves green.', cosas: [['abrigo', 'abrigo'], ['guantes', 'guantes'], ['calcetines', 'calcetines']], botes: ['naranja', 'verde', 'morado', 'amarillo'], cosa: 'guantes', color: 'verde' },
        { en: 'Paint the socks yellow.', cosas: [['abrigo', 'abrigo'], ['guantes', 'guantes'], ['calcetines', 'calcetines']], botes: ['naranja', 'verde', 'morado', 'amarillo'], cosa: 'calcetines', color: 'amarillo' },
        { en: 'Paint the coat orange.', cosas: [['abrigo', 'abrigo'], ['guantes', 'guantes'], ['calcetines', 'calcetines']], botes: ['naranja', 'verde', 'morado', 'amarillo'], cosa: 'abrigo', color: 'naranja' }] }] },
  hilo: { mecanica: 'colocar', dibujo: 'calcetin', nombre: 'el calcetín',
    pistas: ['*Put* quiere decir *pon*. Busca la palabra que dice *dónde*.', LUGARES],
    variantes: [
      { linea: 'a sock in a box', pasos: [
        { en: 'Put the sock in the box.', cosa: 'calcetin', muebles: ['mesa', 'caja_abierta'], huecos: [['on', 0], ['under', 0], ['in', 1], ['next to', 1]], bien: 2 },
        { en: 'Put the spider under the chair.', cosa: 'arana', muebles: ['silla', 'mesa'], huecos: [['on', 0], ['under', 0], ['on', 1], ['under', 1]], bien: 1 },
        { en: 'Put the lamp next to the bed.', cosa: 'lampara', muebles: ['cama'], huecos: [['on', 0], ['under', 0], ['next to', 0]], bien: 2 }] },
      { linea: 'a cat on a bed', dibujo: 'cama', nombre: 'la siesta', pasos: [
        { en: 'Put the cat on the bed.', cosa: 'gato', muebles: ['cama'], huecos: [['next to', 0], ['under', 0], ['on', 0]], bien: 2 },
        { en: 'Put the shoe under the bed.', cosa: 'zapato', muebles: ['cama'], huecos: [['next to', 0], ['under', 0], ['on', 0]], bien: 1 },
        { en: 'Put the ball next to the chair.', cosa: 'pelota', muebles: ['silla', 'caja'], huecos: [['on', 0], ['under', 0], ['next to', 0], ['on', 1]], bien: 2 }] }] },
  mareo: { mecanica: 'formula', dibujo: 'manzana', nombre: 'las manzanas',
    pistas: ['*Add* quiere decir *añade*. ¿Cuántas cosas pide? ¿De qué color?', { dic: [['apple', 'manzana'], ['egg', 'huevo'], ['banana', 'plátano'], ['orange', 'naranja'], ['red', 'rojo'], ['green', 'verde'], ['two', '2'], ['three', '3'], ['five', '5']] }],
    variantes: [
      { linea: 'two red apples', pasos: [
        { en: 'Add two red apples.', cosas: [['manzana', 'rojo', null, 3], ['manzana', 'verde', null, 3], ['platano', 'amarillo', null, 2]], pide: [{ dibujo: 'manzana', color: 'rojo', n: 2 }] },
        { en: 'Add one green apple and three eggs.', cosas: [['manzana', 'rojo', null, 2], ['manzana', 'verde', null, 2], ['huevo', null, null, 4]], pide: [{ dibujo: 'manzana', color: 'verde', n: 1 }, { dibujo: 'huevo', n: 3 }] }] },
      { linea: 'five eggs', dibujo: 'huevo', nombre: 'los huevos', pasos: [
        { en: 'Add five eggs.', cosas: [['huevo', null, null, 6], ['manzana', 'rojo', null, 2]], pide: [{ dibujo: 'huevo', n: 5 }] },
        { en: 'Add two bananas and one orange.', cosas: [['platano', 'amarillo', null, 3], ['naranja', 'naranja', null, 3], ['huevo', null, null, 2]], pide: [{ dibujo: 'platano', n: 2 }, { dibujo: 'naranja', n: 1 }] }] }] },
  huesos: { mecanica: 'monstruo', dibujo: 'mano', nombre: 'el saludo',
    pistas: ['*It has got* quiere decir *tiene*. Fíjate en el número.', CUERPO],
    variantes: [
      { linea: 'a friend with four arms', pasos: [
        { en: 'It has got four arms.', trae: [['boca', null, null, 1]], pide: { parte: 'brazo', n: 4 }, piezas: [['brazo', null, null, 5], ['pierna', null, null, 3]] },
        { en: 'It has got two legs.', pide: { parte: 'pierna', n: 2 }, piezas: [['pierna', null, null, 4], ['oreja', null, null, 2], ['cola', 'l', null, 1]] },
        { en: 'It has got three eyes.', pide: { parte: 'ojo', n: 3 }, piezas: [['ojo', 'p', null, 5], ['nariz', 'p', null, 2]] }] },
      { linea: 'a friend with four ears', dibujo: 'oreja', nombre: 'el oído fino', pasos: [
        { en: 'It has got four ears.', trae: [['boca', null, null, 1], ['ojo', 'g', null, 2]], pide: { parte: 'oreja', n: 4 }, piezas: [['oreja', null, null, 5], ['brazo', null, null, 3]] },
        { en: 'It has got three legs.', pide: { parte: 'pierna', n: 3 }, piezas: [['pierna', null, null, 4], ['brazo', null, null, 3], ['cola', 'l', null, 1]] },
        { en: 'It has got one nose.', pide: { parte: 'nariz', n: 1 }, piezas: [['nariz', 'p', null, 2], ['ojo', 'p', null, 2], ['cuerno', null, null, 2]] }] }] },
  barriga: { mecanica: 'deletrear', dibujo: 'leche', nombre: 'la leche', pistas: LETRAS,
    variantes: [
      { linea: 'cup, milk, lemon', pasos: [
        { palabra: 'cup', dibujo: 'taza', extra: ['a', 't'] }, { palabra: 'milk', dibujo: 'leche', extra: ['e', 'c'] }, { palabra: 'lemon', dibujo: 'limon', extra: ['i', 'a'] }] },
      { linea: 'egg, cake, apple', dibujo: 'manzana', nombre: 'la manzana', pasos: [
        { palabra: 'egg', dibujo: 'huevo', extra: ['a', 'j'] }, { palabra: 'cake', dibujo: 'tarta', extra: ['i', 'q'] }, { palabra: 'apple', dibujo: 'manzana', extra: ['o', 'r'] }] }] },
  // ---------------------------------------------------------------- PRIMAVERA
  fuego: { mecanica: 'formula', dibujo: 'seta', nombre: 'las setas',
    pistas: ['*Add* quiere decir *añade*. Fíjate en el número y en el tamaño.', { dic: [['big', 'grande'], ['small', 'pequeño'], ['mushroom', 'seta'], ['flower', 'flor'], ['leaf, leaves', 'hoja, hojas'], ['star', 'estrella'], ['moon', 'luna'], ['two', '2'], ['three', '3']] }],
    variantes: [
      { linea: 'two big mushrooms', pasos: [
        { en: 'Add two big mushrooms.', cosas: [['seta', null, 'g', 3], ['seta', null, 'p', 4]], pide: [{ dibujo: 'seta', tam: 'g', n: 2 }] },
        { en: 'Add three small flowers and one big leaf.', cosas: [['flor', null, 'g', 2], ['flor', null, 'p', 4], ['hoja', null, 'g', 1], ['hoja', null, 'p', 2]], pide: [{ dibujo: 'flor', tam: 'p', n: 3 }, { dibujo: 'hoja', tam: 'g', n: 1 }] }] },
      { linea: 'three big leaves', dibujo: 'hoja', nombre: 'las hojas', pasos: [
        { en: 'Add three big leaves.', cosas: [['hoja', null, 'g', 4], ['hoja', null, 'p', 4]], pide: [{ dibujo: 'hoja', tam: 'g', n: 3 }] },
        { en: 'Add two small stars and one big moon.', cosas: [['estrella', null, 'g', 2], ['estrella', null, 'p', 3], ['luna', null, 'g', 1], ['luna', null, 'p', 2]], pide: [{ dibujo: 'estrella', tam: 'p', n: 2 }, { dibujo: 'luna', tam: 'g', n: 1 }] }] }] },
  estornudos: { mecanica: 'colocar', dibujo: 'raton', nombre: 'el escondite',
    pistas: ['*Put* quiere decir *pon*. Busca la palabra que dice *dónde*.', LUGARES],
    variantes: [
      { linea: 'a mouse under a table', pasos: [
        { en: 'Put the mouse under the table.', cosa: 'raton', muebles: ['mesa', 'caja'], huecos: [['on', 0], ['under', 0], ['on', 1], ['next to', 1]], bien: 1 },
        { en: 'Put the cat behind the tree.', cosa: 'gato', muebles: ['arbol'], huecos: [['in front of', 0], ['next to', 0], ['behind', 0]], bien: 2 },
        { en: 'Put the flower between the boxes.', cosa: 'flor', muebles: ['caja', 'caja'], huecos: [['on', 0], ['between', 0, 1], ['on', 1]], bien: 1 }] },
      { linea: 'a frog in front of a tree', dibujo: 'rana', nombre: 'el salto de la rana', pasos: [
        { en: 'Put the frog in front of the tree.', cosa: 'rana', muebles: ['arbol'], huecos: [['behind', 0], ['in front of', 0], ['next to', 0]], bien: 1 },
        { en: 'Put the dog behind the box.', cosa: 'perro', muebles: ['caja'], huecos: [['on', 0], ['in front of', 0], ['behind', 0]], bien: 2 },
        { en: 'Put the bee between the flowers.', cosa: 'abeja', muebles: ['flor', 'flor'], huecos: [['on', 0], ['next to', 1], ['between', 0, 1]], bien: 2 }] }] },
  huerto: { mecanica: 'deletrear', dibujo: 'abeja', nombre: 'el zumbido', pistas: LETRAS,
    variantes: [
      { linea: 'bee, frog, tree', pasos: [
        { palabra: 'bee', dibujo: 'abeja', extra: ['i', 'v'] }, { palabra: 'frog', dibujo: 'rana', extra: ['u', 't'] }, { palabra: 'tree', dibujo: 'arbol', extra: ['i', 'l'] }] },
      { linea: 'bird, leaf, flower', dibujo: 'pajaro', nombre: 'el canto del pájaro', pasos: [
        { palabra: 'bird', dibujo: 'pajaro', extra: ['e', 't'] }, { palabra: 'leaf', dibujo: 'hoja', extra: ['i', 'v'] }, { palabra: 'flower', dibujo: 'flor', extra: ['a', 'u'] }] }] },
  memoria: { mecanica: 'monstruo', dibujo: 'nariz', nombre: 'el olor',
    pistas: ['*It has got* quiere decir *tiene*. ¿Es grande o pequeño? ¿Largo o corto?', { dic: [['long', 'largo'], ['short', 'corto'], ['big', 'grande'], ['small', 'pequeño'], ['tail', 'cola'], ['nose', 'nariz'], ['hair', 'pelo'], ['legs', 'piernas'], ['mouth', 'boca']] }],
    variantes: [
      { linea: 'a big nose', pasos: [
        { en: 'It has got a big nose.', trae: [['boca', 'g', null, 1]], pide: { parte: 'nariz', n: 1, tam: 'g' }, piezas: [['nariz', 'g', null, 1], ['nariz', 'p', null, 2], ['oreja', null, null, 2]] },
        { en: 'It has got a long tail.', pide: { parte: 'cola', n: 1, tam: 'l' }, piezas: [['cola', 'l', null, 1], ['cola', 'c', null, 1], ['pierna', 'c', null, 2]] },
        { en: 'It has got three small eyes.', pide: { parte: 'ojo', n: 3, tam: 'p' }, piezas: [['ojo', 'p', null, 4], ['ojo', 'g', null, 3]] }] },
      { linea: 'a small mouth', dibujo: 'boca', nombre: 'el susurro', pasos: [
        { en: 'It has got a small mouth.', trae: [['ojo', 'g', null, 2]], pide: { parte: 'boca', n: 1, tam: 'p' }, piezas: [['boca', 'g', null, 1], ['boca', 'p', null, 1], ['nariz', 'p', null, 1]] },
        { en: 'It has got short hair.', pide: { parte: 'pelo', n: 1, tam: 'c' }, piezas: [['pelo', 'l', null, 1], ['pelo', 'c', null, 1], ['gorro', null, null, 1]] },
        { en: 'It has got two long legs.', pide: { parte: 'pierna', n: 2, tam: 'l' }, piezas: [['pierna', 'l', null, 3], ['pierna', 'c', null, 3]] }] }] },
  arcoiris: { mecanica: 'pintar', dibujo: 'flor', nombre: 'la flor',
    pistas: ['*Paint* quiere decir *pinta*. La última palabra es el color.', { dic: [['pink', 'rosa'], ['red', 'rojo'], ['green', 'verde'], ['orange', 'naranja'], ['blue', 'azul'], ['butterfly', 'mariposa'], ['flower', 'flor'], ['leaf', 'hoja'], ['snail', 'caracol']] }],
    variantes: [
      { linea: 'a red flower', pasos: [
        { en: 'Paint the flower red.', cosas: [['caracol', 'caracol'], ['flor', 'flor'], ['mariposa', 'mariposa'], ['hoja', 'hoja']], botes: ['verde', 'rojo', 'rosa', 'azul', 'naranja'], cosa: 'flor', color: 'rojo' },
        { en: 'Paint the butterfly pink.', cosas: [['caracol', 'caracol'], ['flor', 'flor'], ['mariposa', 'mariposa'], ['hoja', 'hoja']], botes: ['verde', 'rojo', 'rosa', 'azul', 'naranja'], cosa: 'mariposa', color: 'rosa' },
        { en: 'Paint the leaf green.', cosas: [['caracol', 'caracol'], ['flor', 'flor'], ['mariposa', 'mariposa'], ['hoja', 'hoja']], botes: ['verde', 'rojo', 'rosa', 'azul', 'naranja'], cosa: 'hoja', color: 'verde' },
        { en: 'Paint the snail orange.', cosas: [['caracol', 'caracol'], ['flor', 'flor'], ['mariposa', 'mariposa'], ['hoja', 'hoja']], botes: ['verde', 'rojo', 'rosa', 'azul', 'naranja'], cosa: 'caracol', color: 'naranja' }] },
      { linea: 'a blue balloon', dibujo: 'globo', nombre: 'el globo', pistas: ['*Paint* quiere decir *pinta*. La última palabra es el color.', { dic: [['blue', 'azul'], ['green', 'verde'], ['yellow', 'amarillo'], ['orange', 'naranja'], ['pink', 'rosa'], ['balloon', 'globo'], ['frog', 'rana'], ['bee', 'abeja'], ['fish', 'pez']] }], pasos: [
        { en: 'Paint the balloon blue.', cosas: [['rana', 'rana'], ['pez', 'pez'], ['globo', 'globo'], ['abeja', 'abeja']], botes: ['naranja', 'verde', 'azul', 'rosa', 'amarillo'], cosa: 'globo', color: 'azul' },
        { en: 'Paint the frog green.', cosas: [['rana', 'rana'], ['pez', 'pez'], ['globo', 'globo'], ['abeja', 'abeja']], botes: ['naranja', 'verde', 'azul', 'rosa', 'amarillo'], cosa: 'rana', color: 'verde' },
        { en: 'Paint the bee yellow.', cosas: [['rana', 'rana'], ['pez', 'pez'], ['globo', 'globo'], ['abeja', 'abeja']], botes: ['naranja', 'verde', 'azul', 'rosa', 'amarillo'], cosa: 'abeja', color: 'amarillo' },
        { en: 'Paint the fish orange.', cosas: [['rana', 'rana'], ['pez', 'pez'], ['globo', 'globo'], ['abeja', 'abeja']], botes: ['naranja', 'verde', 'azul', 'rosa', 'amarillo'], cosa: 'pez', color: 'naranja' }] }] },
  // ---------------------------------------------------------------- VERANO
  flotar: { mecanica: 'deletrear', dibujo: 'barco', nombre: 'el barquito', pistas: LETRAS,
    variantes: [
      { linea: 'sun, boat, fish', pasos: [
        { palabra: 'sun', dibujo: 'sol', extra: ['a', 'm'] }, { palabra: 'boat', dibujo: 'barco', extra: ['u', 'd'] }, { palabra: 'fish', dibujo: 'pez', extra: ['e', 'c'] }] },
      { linea: 'sea, ball, duck', dibujo: 'pelota', nombre: 'la pelota', pasos: [
        { palabra: 'sea', dibujo: 'ola', extra: ['i', 'c'] }, { palabra: 'ball', dibujo: 'pelota', extra: ['o', 'v'] }, { palabra: 'duck', dibujo: 'pato', extra: ['a', 'q'] }] }] },
  sombra: { mecanica: 'pintar', dibujo: 'sombrilla', nombre: 'la sombrilla',
    pistas: ['*Paint* quiere decir *pinta*. ¿Hay dos iguales? Mira si es *big* o *small*.', { dic: [['big', 'grande'], ['small', 'pequeño'], ['green', 'verde'], ['yellow', 'amarillo'], ['orange', 'naranja'], ['pink', 'rosa'], ['umbrella', 'sombrilla'], ['sun', 'sol'], ['fish', 'pez']] }],
    variantes: [
      { linea: 'a green umbrella', pasos: [
        { en: 'Paint the umbrella green.', cosas: [['pez_p', 'pez', 'p'], ['sombrilla', 'sombrilla'], ['pez_g', 'pez', 'g'], ['sol', 'sol']], botes: ['rosa', 'amarillo', 'verde', 'naranja'], cosa: 'sombrilla', color: 'verde' },
        { en: 'Paint the sun yellow.', cosas: [['pez_p', 'pez', 'p'], ['sombrilla', 'sombrilla'], ['pez_g', 'pez', 'g'], ['sol', 'sol']], botes: ['rosa', 'amarillo', 'verde', 'naranja'], cosa: 'sol', color: 'amarillo' },
        { en: 'Paint the big fish orange.', cosas: [['pez_p', 'pez', 'p'], ['sombrilla', 'sombrilla'], ['pez_g', 'pez', 'g'], ['sol', 'sol']], botes: ['rosa', 'amarillo', 'verde', 'naranja'], cosa: 'pez_g', color: 'naranja' },
        { en: 'Paint the small fish pink.', cosas: [['pez_p', 'pez', 'p'], ['sombrilla', 'sombrilla'], ['pez_g', 'pez', 'g'], ['sol', 'sol']], botes: ['rosa', 'amarillo', 'verde', 'naranja'], cosa: 'pez_p', color: 'rosa' }] },
      { linea: 'a red kite', dibujo: 'cometa', nombre: 'la cometa', pistas: ['*Paint* quiere decir *pinta*. ¿Hay dos iguales? Mira si es *big* o *small*.', { dic: [['big', 'grande'], ['small', 'pequeño'], ['red', 'rojo'], ['purple', 'morado'], ['yellow', 'amarillo'], ['blue', 'azul'], ['kite', 'cometa'], ['bucket', 'cubo'], ['star', 'estrella']] }], pasos: [
        { en: 'Paint the kite red.', cosas: [['estrella_g', 'estrella', 'g'], ['cometa', 'cometa'], ['cubo', 'cubo'], ['estrella_p', 'estrella', 'p']], botes: ['amarillo', 'morado', 'rojo', 'azul'], cosa: 'cometa', color: 'rojo' },
        { en: 'Paint the bucket purple.', cosas: [['estrella_g', 'estrella', 'g'], ['cometa', 'cometa'], ['cubo', 'cubo'], ['estrella_p', 'estrella', 'p']], botes: ['amarillo', 'morado', 'rojo', 'azul'], cosa: 'cubo', color: 'morado' },
        { en: 'Paint the big star yellow.', cosas: [['estrella_g', 'estrella', 'g'], ['cometa', 'cometa'], ['cubo', 'cubo'], ['estrella_p', 'estrella', 'p']], botes: ['amarillo', 'morado', 'rojo', 'azul'], cosa: 'estrella_g', color: 'amarillo' },
        { en: 'Paint the small star blue.', cosas: [['estrella_g', 'estrella', 'g'], ['cometa', 'cometa'], ['cubo', 'cubo'], ['estrella_p', 'estrella', 'p']], botes: ['amarillo', 'morado', 'rojo', 'azul'], cosa: 'estrella_p', color: 'azul' }] }] },
  color: { mecanica: 'monstruo', dibujo: 'mascara', nombre: 'la máscara',
    pistas: ['*It has got* es *tiene*. *It hasn’t got* es *no tiene*: quita esa parte.', CUERPO],
    variantes: [
      { linea: 'a funny mask', pasos: [
        { en: 'It has got blue hair.', trae: [['ojo', 'g', null, 2], ['boca', 'g', null, 1], ['oreja', null, null, 2]], pide: { parte: 'pelo', n: 1, color: 'azul' }, piezas: [['pelo', 'l', 'azul', 1], ['pelo', 'l', 'rojo', 1], ['pelo', 'l', 'verde', 1]] },
        { en: 'It has got a green nose.', pide: { parte: 'nariz', n: 1, color: 'verde' }, piezas: [['nariz', 'g', 'rojo', 1], ['nariz', 'g', 'azul', 1], ['nariz', 'g', 'verde', 1]] },
        { en: 'It hasn’t got ears.', pide: { parte: 'oreja', n: 0 }, piezas: [] }] },
      { linea: 'a funny mask', pasos: [
        { en: 'It has got purple ears.', trae: [['boca', 'g', null, 1], ['cuerno', null, null, 2]], pide: { parte: 'oreja', n: 2, color: 'morado' }, piezas: [['oreja', null, 'morado', 2], ['oreja', null, 'rosa', 2], ['oreja', null, 'verde', 2]] },
        { en: 'It has got yellow eyes.', pide: { parte: 'ojo', n: 2, color: 'amarillo' }, piezas: [['ojo', 'g', 'azul', 2], ['ojo', 'g', 'amarillo', 2], ['ojo', 'g', 'rojo', 2]] },
        { en: 'It hasn’t got a mouth.', pide: { parte: 'boca', n: 0 }, piezas: [] }] }] },
  helado: { mecanica: 'formula', dibujo: 'limon', nombre: 'los limones',
    pistas: ['*Add* quiere decir *añade*. ¿Cuántas cosas pide? ¿Cómo son?', { dic: [['big', 'grande'], ['small', 'pequeño'], ['lemon', 'limón'], ['strawberry', 'fresa'], ['eat', 'comer'], ['wear', 'llevar puesto'], ['things', 'cosas'], ['two', '2'], ['three', '3'], ['four', '4']] }],
    variantes: [
      { linea: 'three small lemons', pasos: [
        { en: 'Add three small lemons.', cosas: [['limon', 'amarillo', 'g', 3], ['limon', 'amarillo', 'p', 4]], pide: [{ dibujo: 'limon', tam: 'p', n: 3 }] },
        { en: 'Add two things you can eat.', cosas: [['platano', 'amarillo', null, 1], ['zapato', null, null, 1], ['pelota', null, null, 1], ['tarta', null, null, 1], ['llave', null, null, 1], ['sombrero_bruja', null, null, 1]], pide: [{ de: ['platano', 'tarta'], n: 2 }] }] },
      { linea: 'four big strawberries', dibujo: 'fresa', nombre: 'las fresas', pasos: [
        { en: 'Add four big strawberries.', cosas: [['fresa', 'rojo', 'g', 5], ['fresa', 'rojo', 'p', 3]], pide: [{ dibujo: 'fresa', tam: 'g', n: 4 }] },
        { en: 'Add two things you can wear.', cosas: [['sombrero_bruja', null, null, 1], ['silla', null, null, 1], ['camiseta', null, null, 1], ['libro', null, null, 1], ['taza', null, null, 1], ['pez', null, null, 1]], pide: [{ de: ['sombrero_bruja', 'camiseta'], n: 2 }] }] }] },
  luna: { mecanica: 'colocar', dibujo: 'lampara', nombre: 'la lámpara',
    pistas: ['*Put* quiere decir *pon*. Busca la palabra que dice *dónde*.', LUGARES],
    variantes: [
      { linea: 'a lamp next to a bed', pasos: [
        { en: 'Put the lamp next to the bed.', cosa: 'lampara', muebles: ['cama'], huecos: [['on', 0], ['next to', 0], ['under', 0]], bien: 1 },
        { en: 'Put the shoes under the bed.', cosa: 'zapatos', muebles: ['cama'], huecos: [['on', 0], ['next to', 0], ['under', 0]], bien: 2 },
        { en: 'Put the cat in front of the door.', cosa: 'gato', muebles: ['puerta', 'silla'], huecos: [['next to', 0], ['in front of', 0], ['on', 1], ['under', 1]], bien: 1 }] },
      { linea: 'a star behind a tree', dibujo: 'estrella', nombre: 'la estrella', pasos: [
        { en: 'Put the star behind the tree.', cosa: 'estrella', muebles: ['arbol'], huecos: [['next to', 0], ['behind', 0], ['in front of', 0]], bien: 1 },
        { en: 'Put the frog between the chairs.', cosa: 'rana', muebles: ['silla', 'silla'], huecos: [['on', 0], ['on', 1], ['between', 0, 1]], bien: 2 },
        { en: 'Put the book in the box.', cosa: 'libro', muebles: ['mesa', 'caja_abierta'], huecos: [['on', 0], ['under', 0], ['in', 1], ['next to', 1]], bien: 2 }] }] }
};
// what the toad says for each precise mistake of a mechanic, and `como`: how it is played, shown only the first time (a string, or one per mode)
EP.datos.avisos = Object.assign(EP.datos.avisos || {}, {
  formula: { como: 'Toca lo que quieres echar. Si lo tocas otra vez, sale.', color: 'Mira el color. ¿Qué color pide la fórmula?', numero: 'Cuenta otra vez. Mira los números de la fórmula.', tam: '¿Grande o pequeño? Mira si dice *big* o *small*.', cosa: 'Hay algo que la fórmula no pide.' },
  pintar: { como: 'Moja el pincel y toca lo que quieres pintar.', color: 'Ese color no es. Mira la última palabra.', cosa: 'Eso no es lo que pide la fórmula. Lee qué hay que pintar.', tam: 'Hay dos. Mira si dice *big* o *small*.' },
  colocar: { como: 'Llévalo a su sitio.', sitio: 'Está *{es}*. La fórmula dice *{en}*.', es: { on: 'encima', in: 'dentro', under: 'debajo', 'next to': 'al lado', behind: 'detrás', 'in front of': 'delante', between: 'en medio' } },
  monstruo: { como: 'Lleva las piezas al monstruo. Toca una pieza para quitarla.', numero: 'Cuenta otra vez. Mira el número de la fórmula.', tam: 'Mira el tamaño: ¿grande o pequeño?, ¿largo o corto?', color: 'Mira el color. ¿Qué color dice la fórmula?', parte: 'Falta la parte que dice la fórmula. Busca la palabra en el diccionario.', sobra: 'Tiene algo que la fórmula no dice. Quítalo.', quitar: '*Hasn’t got* quiere decir que no tiene. Quita esa parte.' },
  deletrear: { como: 'Toca las letras en orden.', mira: 'Mira la palabra. Cuando te la sepas, toca *La sé*.', escribe: 'Ahora escríbela.', la_se: 'La sé', otra_vez: 'Mirar otra vez', primera: 'Esa no es la primera letra. ¿La miramos otra vez?', orden: 'Las primeras letras están bien. Sigue desde ahí.' }
});
})();
