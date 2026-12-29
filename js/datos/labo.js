// El laboratorio: ingredientes, finales, visitantes y todos sus textos. Plan: docs/labo/plan.md.
(() => {
  'use strict';
  const EP = window.EP = window.EP || {};
  EP.datos = EP.datos || {};

  // id: [nombre con articulo, rotulo, dibujo, color, fuerza (2 puntos), segunda (1 punto), capa del liquido, lo que sale por el cuello,
  //      como cae, lo que suelta al caer, palabra, sonido, tono]
  const COSAS = {
    // Cosas de comer: las ocho estan desde el principio
    guindilla: ['una guindilla furiosa', 'guindilla', 'guindilla', 'rojo', 'fuego', 'salto', 'ondas', 'humo', 'cae', 'chispas', '¡Fsss!', 'soplido', 1.3],
    hielo: ['un hielo friolero', 'hielo', 'hielo', 'cielo', 'frio', 'mini', 'cristales', 'copos', 'bota', 'copos', '¡Clinc!', 'clinc', 1],
    gaseosa: ['una gaseosa agitada', 'gaseosa', 'gaseosa', 'lima', 'gas', 'pum', 'burbujas', 'burbujas', 'gotea', 'burbujas', '¡Pssst!', 'soplido', 1.8],
    pimienta: ['una pimienta cosquillosa', 'pimienta', 'pimienta', 'marron', 'estornudo', 'fuego', 'lunares', 'polvo', 'gotea', 'polvo', '¡A… a…!', 'maraca', 1.4],
    chicle: ['un chicle infinito', 'chicle', 'chicle', 'rosa', 'chicle', 'pum', 'hilos', '', 'asoma', 'gotas', '¡Ñam!', 'burbuja', 0.7],
    levadura: ['una levadura loca', 'levadura', 'levadura', 'naranja', 'gigante', 'aire', 'espuma', '', 'gotea', 'humo', '¡Blup!', 'burbuja', 0.5],
    pasa: ['una pasa arrugada', 'pasa', 'pasa', 'morado', 'mini', 'chicle', 'grumos', '', 'cae', 'gotas', '¡Plic!', 'gota', 1.6],
    judias: ['unas judías saltarinas', 'judías', 'judias', 'verde', 'salto', 'gas', 'lunares', '', 'bota', 'gotas', '¡Boing!', 'muelle', 1.2],
    // Cosas de jugar
    globo: ['un globo despistado', 'globo', 'globo', 'turquesa', 'aire', 'pum', 'lisa', '', 'flota', 'burbujas', '¡Fiuuu!', 'silbido', 1.2],
    bigote: ['un bigote postizo', 'bigote', 'bigote', 'marron', 'pelo', 'estornudo', 'pelos', '', 'flota', 'pelos', '¡Ji, ji!', 'burbuja', 1.3],
    maracas: ['unas maracas marchosas', 'maracas', 'maracas', 'naranja', 'baile', 'salto', 'cuadros', 'notas', 'gira', 'notas', '¡Chaca, chaca!', 'maraca', 1],
    calcetin: ['un calcetín apestoso', 'calcetín', 'calcetin_apestoso', 'verde', 'gas', 'estornudo', 'rayas', 'olor', 'pesa', 'humo', '¡Puaj!', 'eructo', 1.3],
    hipo: ['el último hipo de Simón', 'hipo', 'hipo', 'menta', 'salto', 'voz', 'burbujas', 'burbujas', 'huye', 'burbujas', '¡Hip!', 'coger', 1.6],
    luciernaga: ['una luciérnaga discotequera', 'luciérnaga', 'luciernaga_disco', 'amarillo', 'baile', 'color', 'purpurina', 'brillos', 'gira', 'estrellas', '¡Chimpún!', 'brillo', 1],
    baba: ['la baba de carreras', 'baba', 'baba', 'lima', 'chicle', 'baile', 'hilos', '', 'gotea', 'gotas', '¡Chof!', 'soltar', 0.7],
    eco: ['un eco en una caracola', 'eco', 'caracola', 'azul', 'voz', 'doble', 'ondas', 'notas', 'cae', 'notas', '¡Eo, eo, eo!', 'campanita', 0.8],
    // Cosas raras
    pua: ['una púa de peluche', 'púa', 'pua', 'granate', 'pelo', 'estornudo', 'pelos', '', 'flota', 'pelos', '¡Flof!', 'soltar', 1],
    sabana: ['una sábana de fantasma', 'sábana', 'sabana', 'perla', 'invisible', 'aire', 'huecos', 'humo', 'flota', 'humo', '¡Buuu!', 'silbido', 0.6],
    zapatito: ['un zapatito de araña', 'zapatito', 'zapatito', 'azul', 'mini', 'baile', 'cuadros', '', 'asoma', 'estrellas', '¡Tic, tic!', 'toque', 1.7],
    peonza: ['una peonza mareada', 'peonza', 'peonza', 'turquesa', 'baile', 'doble', 'rayas', '', 'gira', 'estrellas', '¡Brrrum!', 'viento', 1.4],
    dentadura: ['una dentadura charlatana', 'dentadura', 'dentadura', 'granate', 'voz', 'frio', 'cuadros', '', 'bota', 'notas', '¡Clac, clac!', 'dientes', 1],
    eructo: ['un eructo en lata', 'eructo', 'eructo', 'verde', 'gas', 'voz', 'burbujas', 'olor', 'pesa', 'burbujas', '¡Burp!', 'eructo', 1],
    llama: ['la llama que echa llamas', 'llama', 'llama', 'naranja', 'fuego', 'pelo', 'ondas', 'humo', 'huye', 'chispas', '¡Fuuu!', 'soplido', 0.8],
    pelusa: ['una pelusa de gato', 'pelusa', 'pelusa', 'perla', 'estornudo', 'invisible', 'pelos', 'polvo', 'flota', 'pelos', '¡Fiu!', 'silbido', 1.7],
    // Cosas rarisimas
    tomate: ['un tomate forzudo', 'tomate', 'tomate_forzudo', 'rojo', 'gigante', 'color', 'lisa', '', 'pesa', 'gotas', '¡Aúpa!', 'golpe', 1],
    boton: ['el botón de no tocar', 'no tocar', 'boton_rojo', 'rojo', 'pum', 'fuego', 'rayas', 'humo', 'pesa', 'chispas', '¡Clic!', 'toque', 0.7],
    arcoiris: ['un cachito de arcoíris', 'arcoíris', 'arcoiris', 'arcoiris', 'color', 'aire', 'rayas', 'brillos', 'flota', 'estrellas', '¡Tachán!', 'brillo', 1.2],
    nube: ['una nube de bolsillo', 'nube', 'nube', 'cielo', 'aire', 'frio', 'espuma', 'gotas', 'flota', 'gotas', '¡Plof!', 'viento', 1],
    sombra: ['una sombra traviesa', 'sombra', 'sombra', 'morado', 'doble', 'invisible', 'lisa', '', 'huye', 'humo', '¡Ja, ja!', 'silbido', 0.7],
    pintura: ['una pintura transparente', 'pintura', 'pintura', 'menta', 'invisible', 'color', 'huecos', 'brillos', 'gotea', 'gotas', '¿Eh?', 'gota', 0.8],
    helado: ['un helado eterno', 'helado', 'helado', 'rosa', 'frio', 'chicle', 'lunares', 'copos', 'pesa', 'gotas', '¡Chup!', 'soltar', 1.2],
    espejo: ['el espejo de la luna', 'espejo', 'espejo', 'amarillo', 'doble', 'color', 'purpurina', 'brillos', 'gira', 'estrellas', '¡Tilín!', 'campanita', 1.2]
  };
  const ingredientes = {};
  for (const [id, [nombre, corto, dibujo, color, fuerza, segunda, capa, sale, cae, suelta, voz, sonido, tono]] of Object.entries(COSAS)) {
    ingredientes[id] = { id, nombre, corto, dibujo, color, fuerza, segunda, capa, sale, cae, suelta, voz, sonido, tono };
  }

  const estantes = [
    { id: 'comer', nombre: 'Cosas de comer', cosas: ['guindilla', 'hielo', 'gaseosa', 'pimienta', 'chicle', 'levadura', 'pasa', 'judias'] },
    { id: 'jugar', nombre: 'Cosas de jugar', cosas: ['globo', 'bigote', 'maracas', 'calcetin', 'hipo', 'luciernaga', 'baba', 'eco'] },
    { id: 'raras', nombre: 'Cosas raras', cosas: ['pua', 'sabana', 'zapatito', 'peonza', 'dentadura', 'eructo', 'llama', 'pelusa'] },
    { id: 'rarisimas', nombre: 'Cosas rarísimas', cosas: ['tomate', 'boton', 'arcoiris', 'nube', 'sombra', 'pintura', 'helado', 'espejo'] }
  ];

  // receta de la historia que lo regala, y lo que se lee al estrenarlo
  const regalos = {
    hipo: ['hipo', 'Él ya no lo quiere.'],
    luciernaga: ['luz', 'No para de bailar.'],
    baba: ['prisa', 'Corre más que él.'],
    eco: ['voz', 'Repite, repite, repite.'],
    pua: ['abrazos', 'No pincha. Hace cosquillas.'],
    sabana: ['calor', 'Está recién planchada.'],
    zapatito: ['hilo', 'Le quedan siete.'],
    peonza: ['mareo', 'Lleva girando desde ayer.'],
    dentadura: ['huesos', 'No se calla nunca.'],
    eructo: ['barriga', 'Ábrelo con cuidado.'],
    llama: ['fuego', 'Quema un poco cuando besa.'],
    pelusa: ['estornudos', 'Vivía debajo de la cama.'],
    tomate: ['huerto', 'Levanta un melón con una hoja.'],
    boton: ['memoria', 'No lo toques. ¿Lo has tocado?'],
    arcoiris: ['arcoiris', 'Es la punta que sobraba.'],
    nube: ['flotar', 'Solo llueve los martes.'],
    sombra: ['sombra', 'Se escapa si no la miras.'],
    pintura: ['color', 'No se ve, pero mancha.'],
    helado: ['helado', 'Lleva cien años sin derretirse.'],
    espejo: ['luna', 'Dentro vive otra luna.']
  };

  // para "Le queda un regusto a ...", cuando el rotulo no sirve
  const aromas = { boton: 'botón rojo' };

  // cada final: nombres que ella puede elegir, pista del cuaderno, lo que hace el matraz (la primera vez y si se repite),
  // la frase alegre de quien la prueba, su sello, las palabras del gag en orden y la del regusto
  const finales = {
    aire: { nombres: ['Poción globo', 'Sube-sube', 'Pies en el techo'], pista: 'Busca algo que se escape volando.', matraz: ['El matraz flota.', '¡El matraz se escapa!'],
      fin: '¡He tocado el techo!', sello: 'globo', color: 'turquesa', dice: ['¡Toc!', '¡Toc, toc!', '¡Pssst…!', '¡PRRRRT!', '¡Pof!'], coda: 'Uy.' },
    salto: { nombres: ['Poción muelle', 'Salta-salta', 'Zumo de canguro'], pista: 'Algo de la cocina da brincos.', matraz: ['El matraz da saltos.', '¡El matraz salta más y más!'],
      fin: '¡He visto mi casa desde arriba!', sello: 'muelle', color: 'verde', dice: ['¡Boing!', '¡BOING!', '¡PLAF!', '¡Plop!'], coda: '¡Boing!' },
    fuego: { nombres: ['Poción volcán', 'Pica-pica', 'Sopa de dragón'], pista: 'Busca algo que pique mucho.', matraz: ['El matraz echa fuego.', '¡Qué calor! Echa más fuego.'],
      fin: '¡Palomitas para todos!', sello: 'fuego', color: 'rojo', dice: ['¡Piiii!', '¡Quema, quema!', '¡FUUU!', 'Pop…', '¡Pop, pop, pop!'], coda: '¡Fsss!' },
    frio: { nombres: ['Poción iglú', 'Brrr-brrr', 'Batido de pingüino'], pista: 'Busca algo que venga del congelador.', matraz: ['El matraz tirita.', '¡El matraz se congela!'],
      fin: '¡Qué fresquito!', sello: 'hielo', color: 'cielo', dice: ['Brrrr…', '¡CLINC!', 'Crac…', '¡CRAS!', '¡Clinc!'], coda: '¡Brrr!' },
    pelo: { nombres: ['Poción peluda', 'Crecepelo', 'Champú de oso'], pista: 'Con un buen bigote se empieza.', matraz: ['¡Al matraz le sale pelo!', '¡Más pelo! Necesita un peine.'],
      fin: '¡Menudo peinado!', sello: 'peine', color: 'marron', dice: ['¡Plop!', '¡FLOF!', '¿Pío?', '¡Chas, chas, chas!'], coda: '¡Plop!' },
    gigante: { nombres: ['Poción estirón', 'Crece-crece', 'Leche de gigante'], pista: 'Lo que hincha los bizcochos hincha más cosas.', matraz: ['El matraz crece.', '¡El matraz crece y crece!'],
      fin: '¡Desde arriba se ve todo!', sello: 'botas', color: 'naranja', dice: ['¡Crec!', '¡Creeec!', '¡CREEEC!', '¡Qué pequeña eres!', '¡Anda!'], coda: '¡Crec!' },
    mini: { nombres: ['Poción pulga', 'Encoge-encoge', 'Zumo de hormiga'], pista: 'Prueba con algo muy arrugado.', matraz: ['El matraz encoge.', '¡Casi no se ve!'],
      fin: '¡He hecho una amiga!', sello: 'hormiga', color: 'azul', dice: ['¡Cui!', '¡Cui, cui!', '¡Eh! ¡Aquí abajo!', '¡Por fin! ¡Alguien de mi tamaño!', '¡PLOP!'], coda: '¡Cui!' },
    estornudo: { nombres: ['Poción achís', 'Moco volador', 'Polvo de nariz'], pista: 'Busca algo que haga cosquillas en la nariz.', matraz: ['El matraz estornuda.', '¡Qué catarro tiene el matraz!'],
      fin: '¡Qué a gusto me he quedado!', sello: 'nariz', color: 'lima', dice: ['A…', 'Aaa…', '¡AAAA…!', '…nada.', '¡ACHÍS!', '¡Achís!', '¡Salud!'], coda: '¡Achís!' },
    baile: { nombres: ['Poción bailona', 'Mueve-mueve', 'Zumo de discoteca'], pista: 'Falta un poco de ritmo.', matraz: ['El matraz baila.', '¡El matraz no para de bailar!'],
      fin: '¡Qué ritmo!', sello: 'bola_disco', color: 'amarillo', dice: ['¡Olé!', 'Uy.'], coda: '¡Chimpún!' },
    gas: { nombres: ['Poción eructo', 'Burbuburp', 'Refresco de ogro'], pista: 'Muchas burbujas… ¿y luego qué?', matraz: ['El matraz eructa.', '¡El matraz eructa otra vez!'],
      fin: '¡Perdón otra vez!', sello: 'boca', color: 'menta', dice: ['Glo… glo…', 'Bup.', '¡Perdón!', '¡BUUUUURP!', '¡Plip!'], coda: '¡Burp!' },
    chicle: { nombres: ['Poción pegajosa', 'Pompa gigante', 'Baba de fresa'], pista: 'Busca algo muy, muy pegajoso.', matraz: ['El matraz hace pompas.', '¡Qué pompa tan grande!'],
      fin: '¡Todavía sabe a fresa!', sello: 'pompa', color: 'rosa', dice: ['Ñam, ñam…', 'Zzzz…', '¡PLAF!', '¡Ñieeec!', '¡Plop!'], coda: '¡Pop!' },
    pum: { nombres: ['Poción pum', 'Cataplún', 'Sopa de trueno'], pista: '¿Y si juntas el fuego y el hielo?', matraz: ['¡Cuidado! El matraz tiembla.', '¡Tiembla toda la mesa!'],
      fin: '¡Otra, otra!', sello: 'explosion', color: 'naranja', dice: ['Uy…', 'Uy… uy…', '¡UY, UY, UY!', 'Puf.', '¡¡PUM!!', 'Cof.'], coda: '¡Pum!' },
    voz: { nombres: ['Poción muuu', 'Loro loro', 'Jarabe de granja'], pista: 'Falta algo que repita, repita, repita.', matraz: ['El matraz dice «muuu».', 'Ahora dice «kikirikí».'],
      fin: 'Ya sé hablar con los patos.', sello: 'pato', color: 'granate', dice: ['¡MUUU!', '¡KIKIRIKÍ!', '…cuac.', '¡Cuac, cuac!', '¿Cuac?', '¡Cuac, cuac, cuac!', '¡Gracias!', '¡De nada!'], coda: '¡Muuu!' },
    invisible: { nombres: ['Poción nadie', '¿Dónde estoy?', 'Agua de fantasma'], pista: 'Los fantasmas saben el truco.', matraz: ['¿Dónde está el matraz?', '¡Ahora sí que no se ve!'],
      fin: '¡Estaba aquí todo el rato!', sello: 'ojo', color: 'perla', dice: ['¡Puf!', '¿Dónde estoy?', '¡Aquí!', 'Plas, plas, plas…', '¡POF!'], coda: '¿Eh?' },
    color: { nombres: ['Poción pintura', 'Arcoíris loco', 'Zumo de camaleón'], pista: 'Sale después de la lluvia.', matraz: ['El matraz cambia de color.', '¡Tiene todos los colores!'],
      fin: '¡Soy una obra de arte!', sello: 'arcoiris', color: 'arcoiris', dice: ['¡Hip!', '¡Uy!', '¡PLAS!', '¡Clonc!'], coda: '¡Hip!' },
    doble: { nombres: ['Poción gemela', 'Yo, yo y yo', 'Batido de espejo'], pista: 'Te sigue a todas partes cuando hace sol.', matraz: ['¡Hay dos matraces!', '¡Y ahora hay tres!'],
      fin: '¡Uf! Conmigo basta.', sello: 'espejo', color: 'morado', dice: ['¡Plop!', '¿Y tú quién eres?', '¡Yo soy yo!', '¿Estamos todos?', '¡Sí!', '¡PLOP!'], coda: '¡Hola!' }
  };

  // quien puede venir. cliente: su nombre esta en EP.datos.clientes. entra: saltos | vuela | baja | desliza. oscuro: casi todo tinta.
  const visitantes = {
    gata: { tipo: 'cliente', cliente: 'tiza', entra: 'saltos', oscuro: true, saluda: '¿Es para mí? ¡Miau!' },
    lechuza: { tipo: 'cliente', cliente: 'ulula', entra: 'vuela', saluda: '¡Uh, uh! ¡Qué sed tengo!' },
    caracol: { tipo: 'cliente', cliente: 'rayo', entra: 'desliza', saluda: 'He venido corriendo. ¿Se nota?' },
    erizo: { tipo: 'cliente', cliente: 'pincho', entra: 'saltos', saluda: 'La pruebo y te doy un abrazo.' },
    arana: { tipo: 'cliente', cliente: 'hilaria', entra: 'baja', oscuro: true, saluda: 'Bajo un momento, que tengo sed.' },
    murcielago: { tipo: 'cliente', cliente: 'ovidio', entra: 'vuela', saluda: '¿Se bebe boca abajo?' },
    esqueleto: { tipo: 'cliente', cliente: 'clac', entra: 'saltos', saluda: '¡Tengo los huesos secos!' },
    cuervo: { tipo: 'cliente', cliente: 'boton', entra: 'saltos', oscuro: true, saluda: 'Pasaba por aquí. ¿Me invitas?' },
    caldero: { tipo: 'cliente', cliente: 'caldero', entra: 'saltos', oscuro: true, saluda: '¡Por fin me toca a mí!' },
    dragona: { tipo: 'cliente', cliente: 'chispa', entra: 'saltos', saluda: 'Tengo la garganta ardiendo.' },
    fantasma: { tipo: 'cliente', cliente: 'tul', entra: 'vuela', saluda: 'Buuu… ¡Buuuenas tardes!' },
    gallina: { tipo: 'especie', nombre: 'Clotilde, la gallina', entra: 'saltos', sin: ['voz'], saluda: '¡Co, co! ¿Qué hay de beber?' },
    pulpo: { tipo: 'especie', nombre: 'Ocho, el pulpo', entra: 'desliza', saluda: 'Ocho vasos, por favor.' },
    robot: { tipo: 'especie', nombre: 'Tuerca, el robot', entra: 'desliza', saluda: 'Bip. Tengo sed. Bip.' },
    momia: { tipo: 'especie', nombre: 'Vendita, la momia', entra: 'saltos', saluda: 'Llevo mil años sin beber.' },
    grumo: { tipo: 'monstruo', nombre: 'Grumo, el monstruo verde', rasgos: { ojos: 1, cuernos: 1, cola: 1 }, color: 'verde', entra: 'saltos', saluda: '¡Grrr! Perdón: ¡gracias!' },
    pompon: { tipo: 'monstruo', nombre: 'Pompón, el monstruo rosa', rasgos: { ojos: 2, cola: 1 }, color: 'rosa', entra: 'saltos', saluda: '¿Hace cosquillas?' },
    zampa: { tipo: 'monstruo', nombre: 'Zampa, el monstruo azul', rasgos: { ojos: 3 }, color: 'azul', entra: 'saltos', saluda: '¿Pica? ¿Pica mucho?' },
    rufo: { tipo: 'monstruo', nombre: 'Rufo, el monstruo naranja', rasgos: { ojos: 2, cuernos: 1 }, color: 'naranja', entra: 'saltos', saluda: 'No muerdo. ¡Tengo sed!' }
  };

  // quien la prueba y que le pasa: su frase propia en lugar de la del final
  const guinos = {
    'gata:estornudo': 'Otra vez no…', 'lechuza:voz': '¡Uh! ¡Muuu! ¡Qué lío!', 'caracol:salto': '¡Soy el caracol más rápido del cielo!', 'erizo:chicle': '¿Quién quiere un abrazo?',
    'arana:doble': '¡Dieciséis patas! ¡Qué lío!', 'murcielago:aire': '¡Si yo ya volaba!', 'esqueleto:pelo': '¡Mi primer pelo!', 'cuervo:invisible': '¿Dónde he dejado mi cuerpo?',
    'caldero:gas': 'Esto me pasa mucho.', 'dragona:fuego': '¡Está suavecita!', 'fantasma:invisible': 'Esto ya lo sabía hacer.', 'gallina:gigante': 'Hoy pongo un huevo enorme.',
    'pulpo:baile': '¡Ocho pies y ningún pisotón!', 'robot:frio': 'Bip. Se me ha helado un tornillo.', 'momia:mini': 'Ahora me sobra venda.', 'grumo:doble': '¡Ahora tengo dos ojos!',
    'pompon:pelo': '¿Más pelo todavía?', 'zampa:estornudo': 'He cerrado los tres ojos.', 'rufo:frio': '¡Un polo de monstruo!'
  };

  // sitios de cada figura en su caja de 200: grupo donde se cuelgan las cosas, ojos [x, y, media separacion], boca, copa [x, y, ancho de la cabeza],
  // barriga [x, y, radio], oidos y caja visible [x0, y0, x1, y1]; los pies estan en y1
  const M = (alto) => ({ cab: '.m-delante', ojos: [100, 90, 19], boca: [100, 127], copa: [100, 50, 80], barriga: [100, 142, 40], oidos: [[44, 92], [156, 92]], caja: [-6, alto, 206, 182] });
  const anclas = {
    gata: { cab: '.k-cabeza', ojos: [100, 64, 24], boca: [100, 92], copa: [100, 28, 74], barriga: [100, 152, 34], oidos: [[52, 60], [148, 60]], caja: [14, 3, 192, 180] },
    lechuza: { cab: '.k-cabeza', ojos: [100, 64, 21], boca: [100, 84], copa: [100, 17, 80], barriga: [100, 138, 40], oidos: [[48, 60], [152, 60]], caja: [38, 12, 162, 192] },
    caracol: { cab: '.k-cara', ojos: [153, 51, 16], boca: [156, 124], copa: [150, 86, 34], barriga: [80, 118, 46], oidos: [[134, 104], [174, 104]], caja: [15, 38, 182, 178] },
    erizo: { cab: '.k-cara', ojos: [100, 100, 18], boca: [100, 124], copa: [100, 80, 70], barriga: [100, 150, 26], oidos: [[58, 104], [142, 104]], caja: [8, 15, 191, 191] },
    arana: { cab: '.i-hilo', ojos: [100, 96, 16], boca: [100, 124], copa: [100, 58, 60], barriga: [100, 112, 40], oidos: [[58, 90], [142, 90]], caja: [10, 36, 189, 164] },
    murcielago: { cab: '.k-giro', ojos: [100, 74, 16], boca: [100, 96], copa: [100, 41, 56], barriga: [100, 124, 22], oidos: [[64, 72], [136, 72]], caja: [5, 22, 194, 175] },
    esqueleto: { cab: '.i-craneo', ojos: [100, 48, 20], boca: [100, 86], copa: [100, 12, 84], barriga: [100, 128, 30], oidos: [[54, 52], [146, 52]], caja: [9, 10, 197, 192] },
    cuervo: { cab: '.k-cabeza', ojos: [100, 68, 19], boca: [100, 96], copa: [100, 42, 60], barriga: [100, 140, 44], oidos: [[58, 72], [144, 72]], caja: [26, 12, 160, 192] },
    caldero: { cab: '.k-borde', ojos: [100, 63, 18], boca: [100, 108], copa: [100, 38, 110], barriga: [100, 140, 56], oidos: [[42, 62], [158, 62]], caja: [8, 24, 192, 194] },
    dragona: { cab: '.k-cabeza', ojos: [100, 52, 20], boca: [100, 93], copa: [100, 20, 78], barriga: [100, 142, 24], oidos: [[54, 60], [146, 60]], caja: [8, 3, 193, 190] },
    fantasma: { cab: '.i-flota', ojos: [100, 78, 20], boca: [100, 106], copa: [100, 18, 70], barriga: [100, 140, 36], oidos: [[42, 80], [158, 80]], caja: [14, 16, 185, 183] },
    gallina: { cab: '.k-cabeza', ojos: [100, 62, 18], boca: [100, 86], copa: [100, 34, 60], barriga: [100, 142, 44], oidos: [[64, 64], [136, 64]], caja: [31, 6, 175, 193] },
    pulpo: { cab: '.k-cabeza', ojos: [100, 84, 22], boca: [100, 112], copa: [100, 26, 84], barriga: [100, 134, 40], oidos: [[46, 84], [154, 84]], caja: [10, 17, 189, 196] },
    robot: { cab: '.k-cabeza', ojos: [100, 58, 22], boca: [100, 86], copa: [100, 28, 76], barriga: [100, 142, 38], oidos: [[52, 60], [148, 60]], caja: [27, 8, 174, 192] },
    momia: { cab: '.k-cabeza', ojos: [100, 60, 20], boca: [100, 88], copa: [100, 18, 74], barriga: [100, 138, 36], oidos: [[54, 62], [146, 62]], caja: [31, 14, 174, 190] },
    grumo: M(30), pompon: M(39), zampa: M(39), rufo: M(30)
  };

  // cosas que se cuelgan de un sitio: [sitio, agarre x, agarre y (fraccion del dibujo), ancho respecto a la cabeza]
  // ancho de la cabeza = copa[2], nunca menos de 56 ni mas de 90; 'cuello' = la boca y 24 mas abajo
  const atrezo = {
    bigote: ['boca', 0.5, 0.42, 0.72], barba: ['boca', 0.5, 0.05, 0.8], tupe: ['copa', 0.5, 0.86, 0.95], mono: ['copa', 0.5, 0.92, 0.6], rizos: ['copa', 0.5, 0.7, 1.25],
    sombrero_bruja: ['copa', 0.52, 0.86, 1.4], bufanda: ['cuello', 0.46, 0.3, 0.9], gorro_fiesta: ['copa', 0.5, 0.92, 0.6], hielo: ['copa', 0.5, 0.95, 0.5],
    pluma: ['copa', 0.1, 0.95, 0.45], nube: ['copa', 0.5, 0.85, 0.85], estrella: ['copa', 0.5, 0.88, 0.5], pajaro: ['copa', 0.55, 0.97, 0.6], hormiga: ['copa', 0.5, 0.95, 0.26], hormiga_labo: ['copa', 0.5, 0.95, 0.26],
    palomita: ['copa', 0.5, 0.85, 0.3], copo: ['ojos', 0.5, 0.2, 0.22]
  };

  // [tinta, papel, t1, t2, t3, t4, t5]
  const paletas = {
    rojo: ['#5A100B', '#FFD9D3', '#E2483D', '#A92B22', '#F7BDB8', '#C93A2F', '#F28A2E'],
    hielo: ['#1F5F8F', '#F3FBFF', '#8FD0F5', '#4FB3F0', '#DDF1FD', '#86C5EA', '#BFE3FB'],
    hollin: ['#0A070C', '#2A2230', '#1C1622', '#0A070C', '#3A3042', '#241C2A', '#2A2230'],
    harina: ['#8F7C99', '#FBFAFC', '#FBFAFC', '#EFE7F7', '#FBFAFC', '#EFE7F7', '#FBFAFC'],
    sombra: Array(7).fill('#CDB9E6')
  };
  // tinta de cada color (y de la harina) para las figuras oscuras, que si no se quedarian negras
  const tintas = { harina: '#B7A6C9', hollin: '#4A4053', rojo: '#8E1F17', naranja: '#9C4B08', amarillo: '#9A6C04', verde: '#1D6230', azul: '#1E4A96', morado: '#4F1C80', rosa: '#A23A6C', turquesa: '#0E7175', menta: '#12805C', cielo: '#1A6CA3', lima: '#587A15', granate: '#7A1A3E', marron: '#6B4020', perla: '#5E4C69' };

  // {cosa}, {cliente}, {pocion}, {efecto}, {n}, {total} y {de} ("de Tul, el fantasma", "del caldero") los pone el juego; *negrita*
  const textos = {
    titulo: 'Laboratorio',
    salir: 'Volver al taller',
    cuaderno: 'Mi cuaderno',
    vacio: 'Aquí no hay receta. *¡Echa lo que quieras!*',
    echado: '*{cosa}.* {efecto}',
    faltan: ['¡Ya está!', 'Falta una cosa.', 'Echa dos cosas más.', 'Echa tres cosas.'],
    lista: '*¡Lista!* Toca la campanilla.',
    campanilla: 'Llamar a alguien',
    anterior: 'Estante anterior',
    siguiente: 'Estante siguiente',
    vaciar: 'Vaciar',
    vaciado: 'Glu, glu, glu… *¡Vacío!*',
    cerrado: 'Prepara la *{pocion}* y te lo dará {cliente}.',
    candado: '¿?',
    aviso: 'Un regalo para tu laboratorio',
    regalo: 'Regalo {de}',
    regalos: '¡Tienes {n} regalos nuevos!',
    regalos_donde: 'Están en los estantes, con una estrella.',
    mezclar: '¡A mezclar!',
    bebe: 'Glu, glu, glu…',
    regusto: 'Le queda un regusto a *{cosa}*.',
    nueva: '¡Poción nueva! ¿Cómo la llamas?',
    cuenta: '{n} de {total} pociones',
    otra: 'Otra poción',
    escondida: '¿Cómo será esta poción?',
    probo: 'La probó {cliente}.',
    repetir: 'Ver otra vez',
    cerrar: 'Cerrar',
    falta: 'Te falta un ingrediente. Lo trae {cliente}.',
    seguir: 'Seguir mezclando',
    completo: '¡Cuaderno completo!',
    completo_texto: 'Has descubierto las {total} pociones del laboratorio.',
    firma: 'Firmado: Simón, el sapo'
  };

  EP.datos.labo = { ingredientes, estantes, regalos, aromas, finales, visitantes, guinos, anclas, atrezo, paletas, tintas, textos };
})();
