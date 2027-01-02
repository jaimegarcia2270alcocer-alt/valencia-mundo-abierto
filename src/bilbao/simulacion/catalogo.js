// Todo lo que se puede levantar: dónde cabe, cuánto cuesta (pesetas), cuánto tarda (días) y para qué sirve.
export const EDIFICIOS = {
  casa: { nombre: 'Casa de vecinos', t: 0, en: ['casco', 'abando', 'portugalete', 'deusto'], p: 2200, d: 40, cabe: 20, clase: 'casco', da: '20 vecinos que pagan consumos.', nota: 'Portal estrecho, cuatro pisos y un mirador para vigilar a los otros miradores.',
    mejora: { n: 'Subir un piso y poner miradores', p: 2400, d: 34, cabe: 32, da: 'Caben 32 vecinos y ninguno pierde detalle de la calle.' } },
  obrera: { nombre: 'Casa obrera', t: 0, en: ['mina', 'desierto', 'portugalete', 'deusto'], p: 1300, d: 28, cabe: 24, clase: 'obrera', da: '24 vecinos para la mina, el muelle y el horno.', nota: 'Dos cuartos, una cocina y paredes que lo oyen todo.',
    mejora: { n: 'Agua y retrete en cada planta', p: 1300, d: 26, cabe: 30, sana: 1, da: 'Caben 30 y sube la salud del barrio.' } },
  barracon: { nombre: 'Barracón', t: 0, en: ['mina'], p: 450, d: 10, cabe: 40, clase: 'obrera', da: '40 camas baratas. Baja el ánimo y la salud.', nota: 'Dicen que es provisional. Las tablas ya han echado raíces.',
    mejora: { n: 'Convertirlo en casa de patio', p: 1100, d: 24, cabe: 34, digno: 1, da: 'Deja de ser un barracón: 34 vecinos con puerta propia.' } },
  villa: { nombre: 'Villa con jardín', t: 1, en: ['arenas', 'abando', 'deusto'], p: 8500, d: 80, cabe: 9, clase: 'rica', da: 'Una familia con dinero. Paga mucho y se queja por carta.', nota: 'Torreta, galería y un banco desde el que mirar la otra orilla.',
    mejora: { n: 'Pabellón, invernadero y pista de tenis', p: 9000, d: 60, cabe: 13, da: 'Cuatro personas más con dinero, y una red que no pesca nada.' } },
  fuente: { nombre: 'Fuente', t: 0, en: null, p: 650, d: 12, agua: 220, mes: 5, da: 'Agua para 220 vecinos.', nota: 'Agua limpia. La ría queda para los barcos y para el que no pregunta.',
    mejora: { n: 'Traída de aguas desde el monte', p: 2200, d: 30, agua: 480, da: 'Agua para 480 vecinos.' } },
  lavadero: { nombre: 'Lavadero', t: 0, en: null, p: 900, d: 16, sirve: 400, mes: 8, da: 'Más salud para 400 vecinos, y todas las noticias del barrio.', nota: 'Aquí se sabe todo un día antes que en el periódico.',
    mejora: { n: 'Techarlo y poner agua caliente', p: 2400, d: 24, sirve: 900, da: 'Sirve a 900 vecinos, y las noticias salen planchadas.' } },
  taberna: { nombre: 'Taberna', t: 0, en: ['casco', 'mina', 'desierto', 'abando', 'portugalete', 'deusto'], p: 950, d: 14, sirve: 350, renta: 45, da: 'Ánimo para 350 vecinos y 45 pesetas al mes.', nota: 'Cuatro mesas, un porrón y dos coros que no se hablan.',
    mejora: { n: 'Café con piano', p: 2600, d: 24, sirve: 700, renta: 105, da: 'Sirve a 700 y deja 105 pesetas al mes. El piano, no.' } },
  iglesia: { nombre: 'Iglesia', t: 1, en: ['casco', 'desierto', 'portugalete', 'abando', 'deusto'], p: 7500, d: 70, sirve: 1500, vejez: 26, mes: 20, da: 'Ánimo, y la villa parece mucho más antigua.', nota: 'Se entrega con goteras. Sin goteras, nadie cree que sea gótica.',
    mejora: { n: 'Torre nueva y campanas', p: 15000, d: 80, sirve: 3200, vejez: 36, da: 'Sirve a 3.200 vecinos. Las campanas dan la hora que creen.' } },
  mercado: { nombre: 'Mercado', t: 1, en: ['casco', 'desierto', 'abando', 'portugalete', 'deusto'], p: 6000, d: 55, sirve: 1200, renta: 190, da: 'Ánimo para 1.200 vecinos y 190 pesetas al mes.', nota: 'Bacalao, alubias y opiniones.',
    mejora: { n: 'Techo de hierro y puestos fijos', p: 16000, d: 80, sirve: 2700, renta: 460, da: 'Sirve a 2.700 vecinos y deja 460 pesetas al mes.' } },
  ayuntamiento: { nombre: 'Casas consistoriales', t: 1, en: ['casco', 'abando'], p: 13000, d: 100, uno: 1, vejez: 12, mes: 90, da: 'Dos cuadrillas más y un aire de cosa seria.', nota: 'El balcón se hizo primero, por si había que salir.',
    mejora: { n: 'Casa consistorial nueva', p: 78000, d: 220, vejez: 6, mes: 190, da: 'Otras dos cuadrillas y más peso en Madrid. El salón es árabe porque nadie dijo que no.' } },
  escuela: { nombre: 'Escuela', t: 1, en: null, p: 5200, d: 50, sirve: 700, mes: 70, da: 'Ánimo para 700 vecinos. Los mayores también miran por la ventana.', nota: 'Se enseña a leer, a escribir y a decir que la escuela es de 1312.',
    mejora: { n: 'Escuela de Artes y Oficios', p: 15000, d: 80, sirve: 1700, mes: 150, da: 'Sirve a 1.700 y el comercio rinde más.' } },
  hospital: { nombre: 'Hospital', t: 1, en: ['mina', 'desierto', 'abando', 'portugalete', 'deusto'], p: 12500, d: 90, sirve: 1500, mes: 160, da: 'Mucha salud para 1.500 vecinos.', nota: 'Camas, sábanas limpias y ventanas que abren.',
    mejora: { n: 'Pabellones nuevos', p: 34000, d: 140, sirve: 3800, mes: 330, da: 'Atiende a 3.800 vecinos en salas separadas y con sol, cuando hay.' } },
  bombas: { nombre: 'Casa de bombas', t: 0, en: ['casco', 'mina', 'desierto', 'abando', 'portugalete', 'deusto', 'arenas'], p: 3800, d: 40, mes: 45, da: 'Bomberos para este barrio. A los de al lado llegan más tarde.', nota: 'Torre para secar las mangueras y para mirar si arde algo. También se mira si ya es la hora.' },
  cuadra: { nombre: 'Cuadra de bueyes', t: 0, en: ['mina'], p: 900, d: 12, lleva: 900, peones: 10, da: 'Baja 900 toneladas al mes hasta la ría.', nota: 'Dos bueyes por carro. Los bueyes conocen el camino; el carretero, casi.' },
  // ---- lo que llega con el dinero ----
  taller: { nombre: 'Taller mecánico', t: 1, en: ['desierto', 'portugalete', 'deusto'], p: 24000, d: 80, peones: 46, renta: 430, da: '46 empleos y 430 pesetas al mes. Hace que el hierro se quede en casa.', nota: 'Arreglan calderas. Las rompen los del taller de al lado.',
    mejora: { n: 'Nave nueva con grúa', p: 30000, d: 80, peones: 80, renta: 860, da: '80 empleos y 860 pesetas al mes.' } },
  banco: { nombre: 'Banco', t: 1, en: ['casco', 'abando', 'deusto'], p: 46000, d: 120, renta: 700, da: 'El dinero que se gana aquí se queda aquí. 700 pesetas al mes.', nota: 'La puerta pesa tanto que dentro parece que hay más.' },
  naviera: { nombre: 'Casa naviera', t: 0, en: ['casco', 'abando'], p: 13000, d: 56, max: 4, renta: 60, da: 'Oficina para tres barcos propios.', nota: 'Un mapa del mundo, cuatro alfileres y un señor que no ha embarcado nunca.' },
  ensanche: { nombre: 'Casa del Ensanche', t: 1, en: ['abando', 'deusto'], p: 17000, d: 90, cabe: 58, clase: 'casco', da: '58 vecinos con ascensor, en cuanto haya ascensor.', nota: 'Miradores blancos, portal de mármol y portero con opiniones.',
    mejora: { n: 'Áticos, ascensor y luz eléctrica', p: 16000, d: 60, cabe: 78, da: 'Caben 78. El ascensor funciona los días que no hay visita.' } },
  estacion: { nombre: 'Estación', t: 1, en: ['abando'], p: 52000, d: 160, uno: 1, renta: 520, mes: 60, da: 'El comercio sube un 5 %. 520 pesetas al mes.', nota: 'El reloj va adelantado para que el tren parezca puntual.' },
  teatro: { nombre: 'Teatro', t: 1, en: ['casco', 'abando'], p: 62000, d: 220, uno: 1, sirve: 6000, renta: 260, da: 'Ánimo para 6.000 vecinos.', nota: 'Desde el gallinero se ve la función y las calvas de quien la paga.' },
  alhondiga: { nombre: 'Alhóndiga', t: 1, en: ['abando', 'desierto'], p: 74000, d: 200, uno: 1, renta: 900, mes: 80, da: 'Vivir cuesta un 3 % menos y deja 900 pesetas al mes.', nota: 'Vino y aceite para toda la villa. Se cata por seguridad.' },
};
/** Lo que no va en un solar: tiene su propio sitio en el mapa. */
export const OBRAS = {
  corta: { nombre: 'Mina a cielo abierto', sitio: 'minas', p: [3500, 9000, 20000], d: [25, 40, 60], t: 4000, peones: 55, da: '4.000 toneladas al mes por cada escalón, si hay gente.', nota: 'Al monte se le quita la tapa y debajo sale rojo.' },
  cargadero: { nombre: 'Cargadero', sitio: 'muelles', p: [1600, 12000], d: [18, 60], t: [70, 520], peones: [16, 30], da: 'Llena un barco cada vez. El segundo escalón es de hierro y va ocho veces más deprisa.', nota: 'El mineral baja solo. Subirlo otra vez no lo ha pedido nadie.' },
  tren: { nombre: 'Ferrocarril minero', sitio: 'linea', p: [38000], d: [150], lleva: 30000, peones: 40, da: 'Baja 30.000 toneladas al mes. Los bueyes se jubilan.', nota: 'Ancho de vía: el que han dicho los ingleses.' },
  hierro: { nombre: 'Muelle de Hierro', sitio: 'linea', p: [40000], d: [260], peones: 0, da: 'Doma la barra de Portugalete: entran barcos el doble de grandes y no encallan.', nota: 'Cientos de metros de muelle para que la arena se lo piense.' },
  aereo: { nombre: 'Tranvía aéreo', sitio: 'linea', p: [24000], d: [80], lleva: 9000, peones: 14, da: 'Baja 9.000 toneladas al mes en cubos colgados de un cable.', nota: 'Sombrero recomendado debajo.' },
  arenal: { nombre: 'Puente del Arenal', sitio: 'linea', p: [34000], d: [150], da: 'Une la villa con Abando. El comercio sube un 4 % y la gente cruza sin mojarse por abajo.', nota: 'Se cruza andando, despacio y saludando.' },
  puented: { nombre: 'Puente de Deusto', sitio: 'linea', p: [190000], d: [380], da: 'Se abre por la mitad para que pasen los barcos. El comercio sube un 5 % y Deusto queda a un paseo.', nota: 'Un puente que se quita el sombrero cuando pasa un barco.' },
  puentev: { nombre: 'Puente Vizcaya', sitio: 'linea', p: [150000], d: [420], renta: 1500, da: 'Lleva gente y carros colgados de un carro, sin parar los barcos. 1.500 pesetas al mes.', nota: 'Un puente que no molesta a los barcos porque no toca el agua ni la conversación.' },
  tranvia: { nombre: 'Tranvía eléctrico', sitio: 'linea', p: [98000], d: [200], renta: 1200, da: 'De Abando a Portugalete por la margen izquierda. El comercio sube un 6 % y deja 1.200 pesetas al mes.', nota: 'Va sin caballos. Hay quien le ofrece alfalfa por si acaso.' },
  aceria: { nombre: 'Acería', sitio: 'linea', p: [240000, 300000], d: [320, 300], peones: 260, renta: 6200, da: '260 empleos y 6.200 pesetas al mes por cada escalón. Pide un alto horno encendido.', nota: 'El hierro entra enfadado y sale con forma de raíl.' },
  astillero: { nombre: 'Astillero', sitio: 'linea', p: [160000, 240000], d: [260, 260], peones: 190, renta: 3600, da: '190 empleos y 3.600 pesetas al mes por cada escalón, y barcos más baratos.', nota: 'Primero se hace el casco. Lo de flotar se mira al final.' },
  estadio: { nombre: 'Campo de San Mamés', sitio: 'linea', p: [70000], d: [150], sirve: 9000, renta: 700, da: 'Ánimo para toda la villa, un domingo de cada dos.', nota: 'Once contra once, y en la grada cuatro mil que lo harían mejor.' },
  horno: { nombre: 'Alto horno', sitio: 'hornos', p: [110000], d: [240], come: 3000, renta: 3400, peones: 210, da: 'Convierte 3.000 toneladas al mes en 3.400 pesetas, 210 empleos y mucho humo.', nota: 'No se apaga nunca. Los vecinos lo usan de reloj.' },
};
export const pieza = (k) => EDIFICIOS[k] ?? OBRAS[k];
/** Lo que vale un edificio tal como está: de serie o mejorado. */
const YA = Object.fromEntries(Object.entries(EDIFICIOS).map(([k, e]) => [k, e.mejora ? { ...e, ...e.mejora } : e]));
export const como = (c) => (c.m ? YA[c.k] : EDIFICIOS[c.k]);
