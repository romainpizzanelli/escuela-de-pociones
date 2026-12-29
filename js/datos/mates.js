(() => {
window.EP = window.EP || {}; EP.datos = EP.datos || {};
// verter:   {meta, inicio?: drops already in the cauldron, suma?: [a, b]}
// repartir: {modo:'partes', cosa, caja, total, grupos, cada} | {modo:'cada', cosa, caja, grupos, cada, total, sobran: extra things on the table} | {modo:'etiqueta', cosa, caja, grupos, cada, respuesta, fichas}
//           {modo:'grupos', cosa, caja, total, cada, grupos: containers needed, cajas: containers on screen} | {modo:'doble', cosa, caja, base, meta, reserva: things on the table}
// reloj:    {hora:[h, m], desde?:[h, m], mas?: minutes}      balanza: {modo:'pesas', sacos, meta, piezas} | {modo:'dinero', meta, piezas, dibujo?: what is bought, else the drawing of the stage} | {modo:'hielo', ya, meta, piezas}
// collar:   {modo:'serie', serie with null gaps, fichas} | {modo:'ordenar', numeros, sentido: 'menor' | 'mayor' = which one goes first}
// medir:    {meta, inicio?: length of the rope, quita?, mitad?, doble?: length of Hilaria}
EP.datos.mates = {
  // ---------------------------------------------------------------- OTOÑO
  hipo: { mecanica: 'verter', dibujo: 'gota', nombre: 'las gotas de luna',
    pistas: ['Cada frasco echa una cantidad: *100*, *10* o *1*.', 'Primero las centenas, luego las decenas y después las unidades.'],
    variantes: [
      { linea: '235 gotas de luna', pasos: [{ meta: 235, enunciado: '*Vierte 235 gotas* de luna.' }] },
      { linea: '142 gotas de luna', pasos: [{ meta: 142, enunciado: '*Vierte 142 gotas* de luna.' }] },
      { linea: '318 gotas de luna', pasos: [{ meta: 318, enunciado: '*Vierte 318 gotas* de luna.' }] }] },
  luz: { mecanica: 'repartir', dibujo: 'seta', nombre: 'las setas',
    pistas: ['Pon una seta en cada frasco y da otra vuelta, hasta que no quede ninguna.', 'Cuenta las setas de cada frasco. ¿Hay las mismas en todos?'],
    variantes: [
      { linea: '12 setas que brillan', pasos: [
        { modo: 'partes', cosa: 'seta', caja: 'frasco', total: 12, grupos: 3, cada: 4, enunciado: 'Reparte *12 setas* en *3 frascos*. Pon las mismas en cada uno.' },
        { modo: 'partes', cosa: 'seta', caja: 'frasco', total: 12, grupos: 2, cada: 6, enunciado: 'Ahora repártelas en *2 frascos*.' }] },
      { linea: '15 setas que brillan', pasos: [
        { modo: 'partes', cosa: 'seta', caja: 'frasco', total: 15, grupos: 3, cada: 5, enunciado: 'Reparte *15 setas* en *3 frascos*. Pon las mismas en cada uno.' },
        { modo: 'partes', cosa: 'seta', caja: 'frasco', total: 15, grupos: 5, cada: 3, enunciado: 'Ahora repártelas en *5 frascos*.' }] },
      { linea: '16 setas que brillan', pasos: [
        { modo: 'partes', cosa: 'seta', caja: 'frasco', total: 16, grupos: 4, cada: 4, enunciado: 'Reparte *16 setas* en *4 frascos*. Pon las mismas en cada uno.' },
        { modo: 'partes', cosa: 'seta', caja: 'frasco', total: 16, grupos: 2, cada: 8, enunciado: 'Ahora repártelas en *2 frascos*.' }] }] },
  prisa: { mecanica: 'reloj', dibujo: 'reloj', nombre: 'el reloj',
    pistas: ['La aguja *corta* marca la hora. La aguja *larga* marca los minutos.', '*En punto*: la larga apunta al 12. *Y media*: la larga apunta al 6.'],
    variantes: [
      { linea: 'un reloj en hora', pasos: [
        { hora: [4, 0], enunciado: 'La fiesta empieza a las *cuatro en punto*. Pon el reloj en hora.' },
        { hora: [5, 30], enunciado: 'La merienda es a las *cinco y media*.' },
        { hora: [8, 30], enunciado: 'Rayo vuelve a casa a las *ocho y media*.' }] },
      { linea: 'un reloj en hora', pasos: [
        { hora: [3, 0], enunciado: 'La carrera empieza a las *tres en punto*. Pon el reloj en hora.' },
        { hora: [4, 30], enunciado: 'Rayo llega a la meta a las *cuatro y media*.' },
        { hora: [9, 30], enunciado: 'Se acuesta a las *nueve y media*.' }] },
      { linea: 'un reloj en hora', pasos: [
        { hora: [5, 0], enunciado: 'La función empieza a las *cinco en punto*. Pon el reloj en hora.' },
        { hora: [6, 30], enunciado: 'Los globos se sueltan a las *seis y media*.' },
        { hora: [10, 0], enunciado: 'La fiesta termina a las *diez en punto*.' }] }] },
  voz: { mecanica: 'balanza', dibujo: 'saco', nombre: 'el saco de castañas',
    pistas: ['Empieza por la pesa más grande que no pase del número.', 'Suma las pesas que has puesto. ¿Cuánto falta?'],
    variantes: [
      { linea: 'un saco de castañas', pasos: [
        { modo: 'pesas', sacos: [18], meta: 18, piezas: [10, 5, 2, 2, 1], enunciado: 'El saco pesa *18 kilos*. Equilibra la balanza.' },
        { modo: 'pesas', sacos: [24], meta: 24, piezas: [20, 10, 5, 2, 2, 1], enunciado: 'Este otro saco pesa *24 kilos*.' }] },
      { linea: 'un saco de castañas', pasos: [
        { modo: 'pesas', sacos: [17], meta: 17, piezas: [10, 5, 2, 2, 1], enunciado: 'El saco pesa *17 kilos*. Equilibra la balanza.' },
        { modo: 'pesas', sacos: [26], meta: 26, piezas: [20, 10, 5, 2, 2, 1], enunciado: 'Este otro saco pesa *26 kilos*.' }] },
      { linea: 'un saco de castañas', pasos: [
        { modo: 'pesas', sacos: [14], meta: 14, piezas: [10, 5, 2, 2, 1], enunciado: 'El saco pesa *14 kilos*. Equilibra la balanza.' },
        { modo: 'pesas', sacos: [28], meta: 28, piezas: [20, 10, 5, 2, 2, 1], enunciado: 'Este otro saco pesa *28 kilos*.' }] }] },
  abrazos: { mecanica: 'collar', dibujo: 'collar', nombre: 'el collar',
    pistas: ['Mira dos cuentas seguidas. ¿Cuánto sube de una a otra?', 'El collar sube siempre lo mismo.'],
    variantes: [
      { linea: 'un collar de números', pasos: [
        { modo: 'serie', serie: [5, 10, 15, null, null, 30], fichas: [20, 25, 18, 24], enunciado: 'Faltan *dos cuentas*. ¿Qué números van?' },
        { modo: 'serie', serie: [3, 6, 9, null, null, 18], fichas: [12, 15, 10, 16], enunciado: 'Otro collar. Faltan *dos cuentas*.' }] },
      { linea: 'un collar de números', pasos: [
        { modo: 'serie', serie: [10, 20, 30, null, null, 60], fichas: [40, 50, 35, 45], enunciado: 'Faltan *dos cuentas*. ¿Qué números van?' },
        { modo: 'serie', serie: [2, 4, 6, null, null, 12], fichas: [8, 10, 7, 9], enunciado: 'Otro collar. Faltan *dos cuentas*.' }] },
      { linea: 'un collar de números', pasos: [
        { modo: 'serie', serie: [15, 20, 25, null, null, 40], fichas: [30, 35, 28, 36], enunciado: 'Faltan *dos cuentas*. ¿Qué números van?' },
        { modo: 'serie', serie: [6, 9, 12, null, null, 21], fichas: [15, 18, 13, 16], enunciado: 'Otro collar. Faltan *dos cuentas*.' }] }] },
  // ---------------------------------------------------------------- INVIERNO
  calor: { mecanica: 'repartir', dibujo: 'chispa', nombre: 'las chispas',
    pistas: ['Cada farol quiere las mismas chispas.', 'Cuenta de 5 en 5, un farol cada vez.'],
    variantes: [
      { linea: '20 chispas de chimenea', pasos: [
        { modo: 'cada', cosa: 'chispa', caja: 'farol', grupos: 4, cada: 5, total: 20, sobran: 3, enunciado: 'Pon *5 chispas* en cada farol.' },
        { modo: 'etiqueta', cosa: 'chispa', caja: 'farol', grupos: 4, cada: 5, respuesta: 20, fichas: [9, 20, 25], enunciado: 'Hay *4 faroles* con *5 chispas* cada uno. ¿Cuántas chispas son?' },
        { modo: 'etiqueta', cosa: 'chispa', caja: 'farol', grupos: 5, cada: 5, respuesta: 25, fichas: [21, 25, 30], enunciado: 'Traen *otro farol igual*. ¿Cuántas chispas hay ahora?' }] },
      { linea: '15 chispas de chimenea', pasos: [
        { modo: 'cada', cosa: 'chispa', caja: 'farol', grupos: 3, cada: 5, total: 15, sobran: 3, enunciado: 'Pon *5 chispas* en cada farol.' },
        { modo: 'etiqueta', cosa: 'chispa', caja: 'farol', grupos: 3, cada: 5, respuesta: 15, fichas: [8, 15, 20], enunciado: 'Hay *3 faroles* con *5 chispas* cada uno. ¿Cuántas chispas son?' },
        { modo: 'etiqueta', cosa: 'chispa', caja: 'farol', grupos: 4, cada: 5, respuesta: 20, fichas: [16, 20, 25], enunciado: 'Traen *otro farol igual*. ¿Cuántas chispas hay ahora?' }] },
      { linea: '10 chispas de chimenea', pistas: ['Cada farol quiere las mismas chispas.', 'Cuenta de 2 en 2, un farol cada vez.'], pasos: [
        { modo: 'cada', cosa: 'chispa', caja: 'farol', grupos: 5, cada: 2, total: 10, sobran: 3, enunciado: 'Pon *2 chispas* en cada farol.' },
        { modo: 'etiqueta', cosa: 'chispa', caja: 'farol', grupos: 5, cada: 2, respuesta: 10, fichas: [7, 10, 12], enunciado: 'Hay *5 faroles* con *2 chispas* cada uno. ¿Cuántas chispas son?' },
        { modo: 'etiqueta', cosa: 'chispa', caja: 'farol', grupos: 6, cada: 2, respuesta: 12, fichas: [11, 12, 14], enunciado: 'Traen *otro farol igual*. ¿Cuántas chispas hay ahora?' }] }] },
  hilo: { mecanica: 'medir', dibujo: 'carrete', nombre: 'el hilo de plata',
    pistas: ['El hilo empieza en el *0* de la regla.', 'Busca un número grande en la regla y sigue contando raya a raya.'],
    variantes: [
      { linea: '12 cm de hilo de plata', pasos: [
        { meta: 12, enunciado: 'Estira el hilo hasta *12 centímetros* y córtalo.' },
        { meta: 7, enunciado: 'Corta otro hilo de *7 centímetros*.' },
        { meta: 8, doble: 4, enunciado: 'Hilaria mide *4 centímetros*. Corta un hilo que mida *el doble*.', pistas: ['*El doble* es dos veces lo mismo.', 'Imagina a Hilaria dos veces, una detrás de otra.'] }] },
      { linea: '14 cm de hilo de plata', pasos: [
        { meta: 14, enunciado: 'Estira el hilo hasta *14 centímetros* y córtalo.' },
        { meta: 9, enunciado: 'Corta otro hilo de *9 centímetros*.' },
        { meta: 10, doble: 5, enunciado: 'Hilaria mide *5 centímetros*. Corta un hilo que mida *el doble*.', pistas: ['*El doble* es dos veces lo mismo.', 'Imagina a Hilaria dos veces, una detrás de otra.'] }] },
      { linea: '11 cm de hilo de plata', pasos: [
        { meta: 11, enunciado: 'Estira el hilo hasta *11 centímetros* y córtalo.' },
        { meta: 6, enunciado: 'Corta otro hilo de *6 centímetros*.' },
        { meta: 12, doble: 6, enunciado: 'Hilaria mide *6 centímetros*. Corta un hilo que mida *el doble*.', pistas: ['*El doble* es dos veces lo mismo.', 'Imagina a Hilaria dos veces, una detrás de otra.'] }] }] },
  mareo: { mecanica: 'reloj', dibujo: 'reloj_arena', nombre: 'el rato de calma',
    pistas: ['*Y cuarto*: la aguja larga apunta al 3. *Menos cuarto*: apunta al 9.', 'En *menos cuarto*, la aguja corta casi ha llegado a la hora que lees.'],
    variantes: [
      { linea: 'un buen rato de calma', pasos: [
        { hora: [8, 15], enunciado: 'Ovidio se acuesta a las *ocho y cuarto*.' },
        { hora: [11, 30], enunciado: 'Sueña que vuela a las *once y media*.' },
        { hora: [6, 45], enunciado: 'Se despierta a las *siete menos cuarto*.' }] },
      { linea: 'un buen rato de calma', pasos: [
        { hora: [7, 15], enunciado: 'Ovidio se acuesta a las *siete y cuarto*.' },
        { hora: [2, 30], enunciado: 'Cambia de postura a las *dos y media*.' },
        { hora: [7, 45], enunciado: 'Se despierta a las *ocho menos cuarto*.' }] },
      { linea: 'un buen rato de calma', pasos: [
        { hora: [9, 15], enunciado: 'Ovidio se acuesta a las *nueve y cuarto*.' },
        { hora: [4, 30], enunciado: 'Bosteza a las *cuatro y media*.' },
        { hora: [5, 45], enunciado: 'Se despierta a las *seis menos cuarto*.' }] }] },
  huesos: { mecanica: 'verter', dibujo: 'bote', nombre: 'el pegamento',
    pistas: ['Piensa el número con cifras: centenas, decenas y unidades.', 'Di el número en voz baja. ¿Oyes alguna decena?'],
    variantes: [
      { linea: 'cuatrocientas seis gotas de pegamento', pasos: [
        { meta: 406, enunciado: 'Vierte *cuatrocientas seis* gotas de pegamento.' },
        { inicio: 406, meta: 426, enunciado: 'Clac ha encontrado otro hueso. Vierte *20 gotas más*.' }] },
      { linea: 'trescientas siete gotas de pegamento', pasos: [
        { meta: 307, enunciado: 'Vierte *trescientas siete* gotas de pegamento.' },
        { inicio: 307, meta: 337, enunciado: 'Clac ha encontrado otro hueso. Vierte *30 gotas más*.' }] },
      { linea: 'quinientas dos gotas de pegamento', pasos: [
        { meta: 502, enunciado: 'Vierte *quinientas dos* gotas de pegamento.' },
        { inicio: 502, meta: 542, enunciado: 'Clac ha encontrado otro hueso. Vierte *40 gotas más*.' }] }] },
  barriga: { mecanica: 'balanza', dibujo: 'saco', nombre: 'la manzanilla',
    pistas: ['Primero suma los dos sacos.', 'Suma las unidades. Si pasan de 9, forman *otra decena*.'],
    variantes: [
      { linea: 'dos sacos de manzanilla', pasos: [
        { modo: 'pesas', sacos: [25, 8], meta: 33, piezas: [20, 10, 5, 2, 2, 1], enunciado: 'Un saco pesa *25 kilos* y el otro, *8 kilos*. Equilibra la balanza.' },
        { modo: 'pesas', sacos: [36, 17], meta: 53, piezas: [20, 20, 10, 5, 2, 2, 1], enunciado: 'Ahora, un saco de *36 kilos* y otro de *17 kilos*.' }] },
      { linea: 'dos sacos de manzanilla', pasos: [
        { modo: 'pesas', sacos: [18, 7], meta: 25, piezas: [20, 10, 5, 2, 2, 1], enunciado: 'Un saco pesa *18 kilos* y el otro, *7 kilos*. Equilibra la balanza.' },
        { modo: 'pesas', sacos: [45, 16], meta: 61, piezas: [20, 20, 10, 10, 5, 2, 1], enunciado: 'Ahora, un saco de *45 kilos* y otro de *16 kilos*.' }] },
      { linea: 'dos sacos de manzanilla', pasos: [
        { modo: 'pesas', sacos: [37, 5], meta: 42, piezas: [20, 20, 10, 5, 2, 2, 1], enunciado: 'Un saco pesa *37 kilos* y el otro, *5 kilos*. Equilibra la balanza.' },
        { modo: 'pesas', sacos: [28, 24], meta: 52, piezas: [20, 20, 10, 5, 2, 2, 1], enunciado: 'Ahora, un saco de *28 kilos* y otro de *24 kilos*.' }] }] },
  // ---------------------------------------------------------------- PRIMAVERA
  fuego: { mecanica: 'verter', dibujo: 'gota', nombre: 'las gotas de sol',
    pistas: ['No empieces de cero: ya hay gotas dentro.', 'Piensa cuántas faltan. Puedes sumar de 100 en 100 y de 10 en 10.'],
    variantes: [
      { linea: '400 gotas de sol', pasos: [
        { inicio: 120, meta: 350, enunciado: 'Ya hay *120 gotas* de sol. Llega hasta *350*.' },
        { inicio: 350, meta: 400, enunciado: 'Ahora, llega hasta *400*.' }] },
      { linea: '500 gotas de sol', pasos: [
        { inicio: 205, meta: 460, enunciado: 'Ya hay *205 gotas* de sol. Llega hasta *460*.' },
        { inicio: 460, meta: 500, enunciado: 'Ahora, llega hasta *500*.' }] },
      { linea: '605 gotas de sol', pasos: [
        { inicio: 140, meta: 500, enunciado: 'Ya hay *140 gotas* de sol. Llega hasta *500*.' },
        { inicio: 500, meta: 605, enunciado: 'Ahora, llega hasta *605*.' }] }] },
  estornudos: { mecanica: 'repartir', dibujo: 'hoja', nombre: 'las dos hojas',
    pistas: ['*La mitad* es repartir en dos partes iguales.', 'Cuenta las mariquitas de cada hoja.'],
    variantes: [
      { linea: '18 mariquitas en dos hojas', pasos: [
        { modo: 'partes', cosa: 'mariquita', caja: 'hoja_grande', total: 18, grupos: 2, cada: 9, enunciado: 'Hay 18 mariquitas. Pon *la mitad* en cada hoja.' },
        { modo: 'doble', cosa: 'mariquita', caja: 'hoja_grande', base: 4, meta: 8, reserva: 12, enunciado: 'En una hoja hay 4 mariquitas. Pon *el doble* en la otra.', pistas: ['*El doble* es dos veces la misma cantidad.', 'Pon las mismas que hay en la primera hoja. Después, otra vez las mismas.'] }] },
      { linea: '14 mariquitas en dos hojas', pasos: [
        { modo: 'partes', cosa: 'mariquita', caja: 'hoja_grande', total: 14, grupos: 2, cada: 7, enunciado: 'Hay 14 mariquitas. Pon *la mitad* en cada hoja.' },
        { modo: 'doble', cosa: 'mariquita', caja: 'hoja_grande', base: 6, meta: 12, reserva: 15, enunciado: 'En una hoja hay 6 mariquitas. Pon *el doble* en la otra.', pistas: ['*El doble* es dos veces la misma cantidad.', 'Pon las mismas que hay en la primera hoja. Después, otra vez las mismas.'] }] },
      { linea: '16 mariquitas en dos hojas', pasos: [
        { modo: 'partes', cosa: 'mariquita', caja: 'hoja_grande', total: 16, grupos: 2, cada: 8, enunciado: 'Hay 16 mariquitas. Pon *la mitad* en cada hoja.' },
        { modo: 'doble', cosa: 'mariquita', caja: 'hoja_grande', base: 7, meta: 14, reserva: 17, enunciado: 'En una hoja hay 7 mariquitas. Pon *el doble* en la otra.', pistas: ['*El doble* es dos veces la misma cantidad.', 'Pon las mismas que hay en la primera hoja. Después, otra vez las mismas.'] }] }] },
  huerto: { mecanica: 'balanza', dibujo: 'tierra', nombre: 'la tierra mágica',
    pistas: ['Empieza por el billete más grande que no pase del precio.', 'Suma lo que llevas. ¿Cuántos euros faltan?'],
    variantes: [
      { linea: 'tierra mágica, 37 euros', pasos: [
        { modo: 'dinero', meta: 37, piezas: [20, 10, 5, 5, 2, 2, 1], enunciado: 'La tierra mágica cuesta *37 euros*. Paga justo.' },
        { modo: 'dinero', dibujo: 'semilla', meta: 18, piezas: [20, 10, 5, 2, 2, 1], enunciado: 'Las semillas cuestan *18 euros*. Paga justo.' }] },
      { linea: 'tierra mágica, 43 euros', pasos: [
        { modo: 'dinero', meta: 43, piezas: [20, 20, 10, 5, 2, 2, 1], enunciado: 'La tierra mágica cuesta *43 euros*. Paga justo.' },
        { modo: 'dinero', dibujo: 'semilla', meta: 26, piezas: [20, 10, 5, 2, 2, 1], enunciado: 'Las semillas cuestan *26 euros*. Paga justo.' }] },
      { linea: 'tierra mágica, 52 euros', pasos: [
        { modo: 'dinero', meta: 52, piezas: [20, 20, 10, 5, 2, 2, 1], enunciado: 'La tierra mágica cuesta *52 euros*. Paga justo.' },
        { modo: 'dinero', dibujo: 'semilla', meta: 29, piezas: [20, 10, 5, 2, 2, 1], enunciado: 'Las semillas cuestan *29 euros*. Paga justo.' }] }] },
  memoria: { mecanica: 'collar', dibujo: 'collar', nombre: 'las cuentas',
    pistas: ['Mira si los números suben o bajan.', 'Mira dos cuentas seguidas. ¿Cuánto cambia de una a otra?'],
    variantes: [
      { linea: 'unas cuentas en fila', pasos: [
        { modo: 'serie', serie: [170, 180, 190, null, null, 220], fichas: [200, 210, 191, 300], enunciado: 'Faltan *dos cuentas*. ¿Qué números van?' },
        { modo: 'serie', serie: [50, 45, 40, null, null, 25], fichas: [35, 30, 39, 20], enunciado: 'Este collar va *hacia atrás*.' }] },
      { linea: 'unas cuentas en fila', pasos: [
        { modo: 'serie', serie: [280, 290, 300, null, null, 330], fichas: [310, 320, 301, 400], enunciado: 'Faltan *dos cuentas*. ¿Qué números van?' },
        { modo: 'serie', serie: [30, 27, 24, null, null, 15], fichas: [21, 18, 23, 20], enunciado: 'Este collar va *hacia atrás*.' }] },
      { linea: 'unas cuentas en fila', pasos: [
        { modo: 'serie', serie: [400, 500, 600, null, null, 900], fichas: [700, 800, 601, 610], enunciado: 'Faltan *dos cuentas*. ¿Qué números van?' },
        { modo: 'serie', serie: [100, 90, 80, null, null, 50], fichas: [70, 60, 79, 85], enunciado: 'Este collar va *hacia atrás*.' }] }] },
  arcoiris: { mecanica: 'reloj', dibujo: 'sol', nombre: 'el rayo de sol',
    pistas: ['En *una hora*, la aguja larga da una vuelta entera.', 'En *media hora*, la aguja larga da media vuelta.'],
    variantes: [
      { linea: 'un buen rato de sol', pasos: [
        { desde: [3, 0], mas: 60, hora: [4, 0], enunciado: 'Son las *tres en punto*. La concha toma el sol *una hora*. ¿Qué hora será?' },
        { desde: [4, 0], mas: 30, hora: [4, 30], enunciado: 'Ahora, *media hora* más de sol.' },
        { desde: [5, 30], mas: 60, hora: [6, 30], enunciado: 'Son las *cinco y media*. La pintura se seca en *una hora*.' }] },
      { linea: 'un buen rato de sol', pasos: [
        { desde: [2, 0], mas: 60, hora: [3, 0], enunciado: 'Son las *dos en punto*. La concha toma el sol *una hora*. ¿Qué hora será?' },
        { desde: [3, 0], mas: 30, hora: [3, 30], enunciado: 'Ahora, *media hora* más de sol.' },
        { desde: [6, 30], mas: 60, hora: [7, 30], enunciado: 'Son las *seis y media*. La pintura se seca en *una hora*.' }] },
      { linea: 'un buen rato de sol', pasos: [
        { desde: [10, 0], mas: 60, hora: [11, 0], enunciado: 'Son las *diez en punto*. La concha toma el sol *una hora*. ¿Qué hora será?' },
        { desde: [11, 0], mas: 30, hora: [11, 30], enunciado: 'Ahora, *media hora* más de sol.' },
        { desde: [4, 30], mas: 60, hora: [5, 30], enunciado: 'Son las *cuatro y media*. La pintura se seca en *una hora*.' }] }] },
  // ---------------------------------------------------------------- VERANO
  flotar: { mecanica: 'medir', dibujo: 'cuerda', nombre: 'la cuerda marinera',
    pistas: ['Mira en qué raya termina la cuerda.', 'Busca un número grande en la regla y sigue contando raya a raya.'],
    variantes: [
      { linea: '15 cm de cuerda marinera', pasos: [
        { meta: 15, enunciado: 'Corta una cuerda de *15 centímetros*.' },
        { inicio: 18, quita: 5, meta: 13, enunciado: 'Esta cuerda mide *18 centímetros*. Quítale *5 centímetros*.', pistas: ['Quitar es restar: la cuerda tiene que quedar más corta.', 'Cuenta 5 rayas hacia atrás desde el final.'] },
        { inicio: 20, mitad: true, meta: 10, enunciado: 'Esta cuerda mide *20 centímetros*. Deja solo *la mitad*.', pistas: ['*La mitad* es una de dos partes iguales.', 'Las dos partes tienen que medir lo mismo.'] }] },
      { linea: '17 cm de cuerda marinera', pasos: [
        { meta: 17, enunciado: 'Corta una cuerda de *17 centímetros*.' },
        { inicio: 16, quita: 4, meta: 12, enunciado: 'Esta cuerda mide *16 centímetros*. Quítale *4 centímetros*.', pistas: ['Quitar es restar: la cuerda tiene que quedar más corta.', 'Cuenta 4 rayas hacia atrás desde el final.'] },
        { inicio: 18, mitad: true, meta: 9, enunciado: 'Esta cuerda mide *18 centímetros*. Deja solo *la mitad*.', pistas: ['*La mitad* es una de dos partes iguales.', 'Las dos partes tienen que medir lo mismo.'] }] },
      { linea: '19 cm de cuerda marinera', pasos: [
        { meta: 19, enunciado: 'Corta una cuerda de *19 centímetros*.' },
        { inicio: 17, quita: 6, meta: 11, enunciado: 'Esta cuerda mide *17 centímetros*. Quítale *6 centímetros*.', pistas: ['Quitar es restar: la cuerda tiene que quedar más corta.', 'Cuenta 6 rayas hacia atrás desde el final.'] },
        { inicio: 12, mitad: true, meta: 6, enunciado: 'Esta cuerda mide *12 centímetros*. Deja solo *la mitad*.', pistas: ['*La mitad* es una de dos partes iguales.', 'Las dos partes tienen que medir lo mismo.'] }] }] },
  sombra: { mecanica: 'repartir', dibujo: 'farol', nombre: 'la luz de los faroles',
    pistas: ['Llena un farol y empieza otro, hasta que no quede ninguna.', 'Puede que sobren faroles vacíos. No pasa nada.'],
    variantes: [
      { linea: '20 luciérnagas en faroles', pasos: [
        { modo: 'grupos', cosa: 'luciernaga', caja: 'farol', total: 20, cada: 5, grupos: 4, cajas: 6, enunciado: 'Mete *5 luciérnagas* en cada farol, hasta que no quede ninguna.' },
        { modo: 'grupos', cosa: 'luciernaga', caja: 'farol', total: 20, cada: 10, grupos: 2, cajas: 4, enunciado: 'Son las mismas 20. Ahora mete *10* en cada farol.' }] },
      { linea: '18 luciérnagas en faroles', pasos: [
        { modo: 'grupos', cosa: 'luciernaga', caja: 'farol', total: 18, cada: 3, grupos: 6, cajas: 7, enunciado: 'Mete *3 luciérnagas* en cada farol, hasta que no quede ninguna.' },
        { modo: 'grupos', cosa: 'luciernaga', caja: 'farol', total: 18, cada: 6, grupos: 3, cajas: 5, enunciado: 'Son las mismas 18. Ahora mete *6* en cada farol.' }] },
      { linea: '16 luciérnagas en faroles', pasos: [
        { modo: 'grupos', cosa: 'luciernaga', caja: 'farol', total: 16, cada: 4, grupos: 4, cajas: 6, enunciado: 'Mete *4 luciérnagas* en cada farol, hasta que no quede ninguna.' },
        { modo: 'grupos', cosa: 'luciernaga', caja: 'farol', total: 16, cada: 8, grupos: 2, cajas: 4, enunciado: 'Son las mismas 16. Ahora mete *8* en cada farol.' }] }] },
  color: { mecanica: 'collar', dibujo: 'concha', nombre: 'las conchas',
    pistas: ['Mira primero las centenas.', 'Si las centenas son iguales, compara las decenas.'],
    variantes: [
      { linea: 'cinco conchas en orden', pasos: [
        { modo: 'ordenar', numeros: [839, 389, 938, 398, 893], sentido: 'menor', enunciado: 'Ordena las conchas *de menor a mayor*.' },
        { modo: 'ordenar', numeros: [706, 607, 760, 670], sentido: 'mayor', enunciado: 'Estas otras, *de mayor a menor*.' }] },
      { linea: 'cinco conchas en orden', pasos: [
        { modo: 'ordenar', numeros: [452, 245, 524, 254, 542], sentido: 'menor', enunciado: 'Ordena las conchas *de menor a mayor*.' },
        { modo: 'ordenar', numeros: [309, 930, 390, 903], sentido: 'mayor', enunciado: 'Estas otras, *de mayor a menor*.' }] },
      { linea: 'cinco conchas en orden', pasos: [
        { modo: 'ordenar', numeros: [671, 167, 716, 176, 761], sentido: 'menor', enunciado: 'Ordena las conchas *de menor a mayor*.' },
        { modo: 'ordenar', numeros: [508, 850, 580, 805], sentido: 'mayor', enunciado: 'Estas otras, *de mayor a menor*.' }] }] },
  helado: { mecanica: 'balanza', dibujo: 'hielo', nombre: 'los cubitos de hielo',
    pistas: ['Cuenta desde los que ya hay hasta los que hacen falta.', 'Primero llega a la decena siguiente. Después, cuenta de 10 en 10.'],
    variantes: [
      { linea: 'muchos cubitos de hielo', pasos: [
        { modo: 'hielo', ya: 26, meta: 50, piezas: [10, 10, 5, 2, 2, 1], enunciado: 'Hay *26 cubitos*. Tiene que haber *50*. Añade los que faltan.' },
        { modo: 'hielo', ya: 38, meta: 60, piezas: [10, 10, 5, 2, 2, 1], enunciado: 'Otro cubo: hay *38*. Tiene que haber *60*.' }] },
      { linea: 'muchos cubitos de hielo', pasos: [
        { modo: 'hielo', ya: 34, meta: 50, piezas: [10, 10, 5, 2, 2, 1], enunciado: 'Hay *34 cubitos*. Tiene que haber *50*. Añade los que faltan.' },
        { modo: 'hielo', ya: 47, meta: 70, piezas: [10, 10, 5, 2, 2, 1], enunciado: 'Otro cubo: hay *47*. Tiene que haber *70*.' }] },
      { linea: 'muchos cubitos de hielo', pasos: [
        { modo: 'hielo', ya: 29, meta: 40, piezas: [10, 10, 5, 2, 2, 1], enunciado: 'Hay *29 cubitos*. Tiene que haber *40*. Añade los que faltan.' },
        { modo: 'hielo', ya: 53, meta: 80, piezas: [10, 10, 5, 2, 2, 1], enunciado: 'Otro cubo: hay *53*. Tiene que haber *80*.' }] }] },
  luna: { mecanica: 'verter', dibujo: 'gota', nombre: 'las gotas de noche',
    pistas: ['Suma primero las centenas, después las decenas y al final las unidades.', 'Si juntas 10 unidades, puedes cambiarlas por *1 decena*.'],
    variantes: [
      { linea: '248 + 135 gotas de noche', pasos: [{ suma: [248, 135], meta: 383, enunciado: 'Vierte *248 + 135* gotas de noche.' }] },
      { linea: '167 + 218 gotas de noche', pasos: [{ suma: [167, 218], meta: 385, enunciado: 'Vierte *167 + 218* gotas de noche.' }] },
      { linea: '329 + 144 gotas de noche', pasos: [{ suma: [329, 144], meta: 473, enunciado: 'Vierte *329 + 144* gotas de noche.' }] }] }
};
// what the toad says for each precise mistake of a mechanic, and `como`: how it is played, shown only the first time (a string, or one per mode)
EP.datos.avisos = Object.assign(EP.datos.avisos || {}, {
  verter: { como: 'Toca un frasco para echar gotas.', rotulos: { llevas: 'Llevas', centenas: 'centenas', decenas: 'decenas', unidades: 'unidades' },
    mucho: 'Te has pasado. Toca *Quitar* y cuenta otra vez.', poco: 'Aún faltan gotas. Compara tu número con el de la receta.',
    centenas: 'Las centenas están bien. Revisa las decenas y las unidades.', decenas: 'Vas muy bien. Revisa solo las unidades.', lleno: 'Ya hay 9 centenas. No caben más.' },
  balanza: { como: { pesas: 'Lleva las pesas al plato vacío.', dinero: 'Pon el dinero en el mostrador.', hielo: 'Toca una bolsa para echar el hielo.' },
    pasa: 'Te has pasado: las pesas pesan más. Quita una y prueba con otra.', mucho: 'Has puesto de más. Quita algo y suma otra vez.', poco: 'Faltan euros. Suma lo que llevas.', pagar: 'Pagar', derrama: '¡Se sale! Quita una bolsa y prueba con otra.' },
  repartir: { como: { partes: 'Arrastra, o toca un sitio para echar una.', cada: 'Arrastra, o toca un sitio para echar una.', grupos: 'Arrastra, o toca un sitio para echar una.', doble: 'Arrastra, o toca la hoja para poner una.', etiqueta: 'Lleva el número a la etiqueta.' },
    desigual: 'No hay las mismas en cada sitio. Cuenta y compara.', fuera: 'Todavía quedan algunas fuera.', cada: 'Cuenta las de cada sitio y lee otra vez cuántas pide.', doble_poco: 'Todavía no es el doble. Cuenta otra vez.', doble_mucho: 'Hay más del doble. Quita algunas.', etiqueta: 'Ese número no es. Cuenta farol a farol.' },
  reloj: { como: 'Gira las agujas con el dedo.',
    cambiadas: 'Has cambiado las agujas. La *corta* marca la hora y la *larga*, los minutos.', hora: 'Los minutos están bien. Mira otra vez la hora.', minutos: 'La hora está bien. Mira otra vez los minutos.', menos: 'En *menos cuarto*, la aguja corta todavía no ha llegado a la hora que lees.' },
  collar: { como: 'Arrastra cada pieza a su hueco.', serie: 'Esa cuenta no va ahí. Mira cuánto cambia de una a otra.', orden: 'Esa concha no va ahí. Compara primero las centenas.' },
  medir: { como: { hilo: 'Tira del hilo y córtalo.', cuerda: 'Mueve las tijeras y corta.' }, cortar: 'Cortar', corto: 'Has cortado demasiado pronto. Mira la raya.', largo: 'Has cortado demasiado lejos. Mira la raya.' }
});
})();
