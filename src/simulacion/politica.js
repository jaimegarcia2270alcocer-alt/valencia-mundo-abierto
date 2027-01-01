// Política: etapas, grupos, ministros, leyes, proyectos, ordenanzas y parlamento.
// La Zona, sus ministros y sus partidos son inventados. «real» cuenta lo que pasó de verdad; las fuentes están en docs/DATOS.md.
export const GRUPOS = {
  vecinos: { nombre: 'Vecinos', peso: 0.44, quiere: 'casas, escuelas y poder hablar' },
  comercio: { nombre: 'Comercio', peso: 0.2, quiere: 'clientes, calles sin atascos y Fallas' },
  huerta: { nombre: 'Llauradors', peso: 0.17, quiere: 'que no se toque la huerta y buenos precios' },
  empresa: { nombre: 'Industria y obra', peso: 0.19, quiere: 'suelo, talleres y puerto' },
};
export const ETAPAS = {
  tecnocracia: { nombre: 'Tecnocracia', texto: 'Mandas por decreto. Nadie vota, pero Madrid te puede quitar la Zona.' },
  transicion: { nombre: 'Transición', texto: 'Franco ha muerto. Habrá elecciones en junio de 1977 y necesitarás votos.' },
  democracia: { nombre: 'Democracia', texto: 'El Parlamento de la Zona vota tus leyes y proyectos. Cada cuatro años hay elecciones.' },
};

export const MINISTERIOS = {
  hacienda: { nombre: 'Hacienda', gente: {
    primo: { nombre: 'Paquito', quien: 'tu primo', saber: 1, sueldo: 4, m: { recaudacion: 0.94, sospecha: 1 }, texto: 'Llevaba las cuentas de una peña ciclista. Faltaba dinero.' },
    economista: { nombre: 'Amparo Llorens', quien: 'economista', saber: 5, sueldo: 22, m: { recaudacion: 1.1 }, texto: 'Recauda un 10 % más. Te llevará la contraria.' },
    banquero: { nombre: 'Rogelio Talens', quien: 'banquero', saber: 3, sueldo: 14, m: { recaudacion: 1.04, demandaT: 6, sospecha: 0.6 }, texto: 'Trae inversores. Algunos son amigos suyos.' } } },
  obras: { nombre: 'Obras y Vivienda', gente: {
    sobrino: { nombre: 'Vicentín', quien: 'tu sobrino', saber: 1, sueldo: 4, m: { obras: 0.9, sospecha: 0.5 }, texto: 'Aprobó dibujo técnico a la tercera. Las obras van más lentas.' },
    ingeniero: { nombre: 'Ernest Climent', quien: 'ingeniero de caminos', saber: 5, sueldo: 20, m: { obras: 1.12, costeCalle: 0.85 }, texto: 'Calles un 15 % más baratas y obras algo más rápidas.' },
    constructor: { nombre: 'Salvador Belloch', quien: 'constructor', saber: 2, sueldo: 8, m: { obras: 1.35, calidad: -2, sospecha: 1.4 }, texto: 'Construye muy deprisa. Casualmente, siempre gana su empresa.' } } },
  orden: { nombre: 'Orden y Prensa', gente: {
    coronel: { nombre: 'El coronel Bermúdez', quien: 'militar', saber: 2, sueldo: 10, m: { madridMeta: 8, vecinosMeta: -5, protestas: 0.6 }, texto: 'Menos protestas y Madrid contento. Los vecinos le tienen miedo.' },
    periodista: { nombre: 'Carmen Ferrando', quien: 'periodista', saber: 5, sueldo: 16, m: { vecinosMeta: 4, madridMeta: -4, influencia: 1.1 }, texto: 'Sabe lo que piensa la calle. En Madrid no gusta nada.' },
    vecino: { nombre: 'Manolo', quien: 'tu compañero de dominó', saber: 1, sueldo: 3, m: { vecinosMeta: 1 }, texto: 'Lo sabe todo de todos. Y lo cuenta.' } } },
  campo: { nombre: 'Trabajo y Huerta', gente: {
    llaurador: { nombre: 'El tio Nelo', quien: 'llaurador', saber: 4, sueldo: 7, m: { cosecha: 1.1, huertaMeta: 6 }, texto: 'Cosechas un 10 % mejores. No quiere ver una fábrica cerca.' },
    perita: { nombre: 'Elvira Domènech', quien: 'perita agrónoma', saber: 5, sueldo: 18, m: { cosecha: 1.16, demandaT: 5 }, texto: 'Máquinas, abonos y cuentas claras.' },
    suegra: { nombre: 'Tu suegra', quien: 'familia', saber: 3, sueldo: 0, m: { vecinosMeta: 3, influencia: 0.95 }, texto: 'No cobra. Tampoco se calla.' } } },
};

// Nivel 0: mano dura. Nivel 1: se tolera. Nivel 2: libertad.
/** Las normas con «coste» se pagan cada mes, en miles de pesetas por vecino. Las de «ayuda» son subsidios: contentan a unos y molestan a otros. */
export const LEYES = {
  prensa: { nombre: 'Lo que se publica', niveles: ['Censura previa', 'Con vigilancia', 'Prensa libre'], textos: ['Los escándalos tardan en salir.', 'Se puede criticar un poco.', 'Todo sale en los periódicos, también lo tuyo.'], vecinos: [-5, 0, 5], madrid: [6, 1, -9] },
  calle: { nombre: 'Reunirse y protestar', niveles: ['Prohibido', 'Con permiso', 'Libre'], textos: ['Menos protestas, pero más duras.', 'Hay que pedirlo antes.', 'La gente protesta más y se enfada menos.'], vecinos: [-4, 0, 4], madrid: [5, 1, -7] },
  sindicatos: { nombre: 'Sindicatos', niveles: ['Solo el sindicato vertical', 'Se toleran otros', 'Libres'], textos: ['Sueldos bajos: abren más talleres.', 'Ni una cosa ni la otra.', 'Mejores sueldos y menos beneficios.'], vecinos: [-4, 0, 4], empresa: [6, 0, -6], madrid: [4, 0, -5], m: [{ demandaT: 14, calidad: -2 }, {}, { demandaT: -8, calidad: 3 }] },
  industria: { nombre: 'Normas para las fábricas', niveles: ['Sin normas', 'Normas básicas', 'Normas estrictas'], textos: ['Producen un 20 % más, con el doble de humo.', 'Humo y producción normales.', 'Mucho menos humo y un 15 % menos de producción.'], vecinos: [-4, 0, 4], empresa: [7, 0, -7], m: [{ fabrica: 1.2, humo: 2, demandaT: 10 }, {}, { fabrica: 0.85, humo: 0.35, demandaT: -10 }] },
  salario: { nombre: 'Salario mínimo', niveles: ['El de Madrid', 'Un poco más', 'Alto'], textos: ['60 pesetas al día.', 'Vienen más jornaleros. Las fábricas protestan.', 'Se vive mejor, pero abren menos talleres y venden más caro.'], vecinos: [-1, 2, 5], empresa: [3, -3, -9], huerta: [2, -2, -6], m: [{}, { demandaT: -5, fabrica: 0.98 }, { demandaT: -16, fabrica: 0.93 }] },
  alquiler: { nombre: 'Alquileres', niveles: ['Libres', 'Con tope', 'Tope bajo'], textos: ['Suben cuando no quedan pisos.', 'No pueden dispararse. Se construye algo menos.', 'Baratos para todos. Se construye bastante menos.'], vecinos: [-1, 2, 4], empresa: [3, -2, -6], m: [{}, { obras: 0.93 }, { obras: 0.8 }] },
  reparto: { nombre: 'Quién paga más', niveles: ['Todos igual', 'Los ricos, algo más', 'Los ricos, mucho más'], textos: ['El reparto que salga.', 'Baja la desigualdad. A los dueños les escuece.', 'Baja mucho. Alguno se lleva el dinero a Suiza.'], vecinos: [-1, 1, 3], empresa: [2, -3, -9], madrid: [1, 0, -3], m: [{}, { demandaT: -3 }, { demandaT: -12, recaudacion: 0.97 }] },
  cuidado: { nombre: 'Cuidar las calles', niveles: ['Lo justo', 'Con cariño', 'Como un salón'], textos: ['Se barre y ya.', 'Macetas, bancos y bandas de música. Cuesta más cuanta más gente vive.', 'Flores en cada esquina y música todas las semanas. Muy caro en una ciudad grande.'], coste: [0, 0.012, 0.035], vecinos: [0, 3, 6], m: [{}, { calidad: 2, turismo: 20 }, { calidad: 5, valor: 0.04, turismo: 60 }] },
  lengua: { nombre: 'El valenciano', niveles: ['Solo castellano', 'Se tolera', 'En la escuela y en la calle'], textos: ['Ni en los rótulos.', 'En casa y en las Fallas.', 'También en las clases y en los papeles.'], vecinos: [-2, 0, 3], huerta: [-6, 0, 6], madrid: [4, 0, -5] },
};

Object.assign(LEYES, {
  pensiones: { ayuda: true, nombre: 'Paga para los mayores', niveles: ['Nada', 'Extra en Navidad', 'Todos los meses'], textos: ['Que ahorren.', 'Una alegría y un turrón.', 'Votan mucho y se acuerdan.'], coste: [0, 0.009, 0.03], vecinos: [0, 5, 10], empresa: [0, -2, -5] },
  joven: { ayuda: true, nombre: 'Alquiler para jóvenes', niveles: ['Nada', 'Media ayuda', 'Ayuda entera'], textos: ['Que vivan con sus padres.', 'Se van de casa a los treinta.', 'Se van antes. Los caseros también se enteran y suben el precio.'], coste: [0, 0.008, 0.024], vecinos: [0, 3, 6], comercio: [0, 1, 2], empresa: [0, 0, -2], m: [{}, { demandaV: 5 }, { demandaV: 12 }] },
  campo: { ayuda: true, nombre: 'Ayuda a los llauradors', niveles: ['Nada', 'Si hiela', 'Todas las cosechas'], textos: ['El campo es así.', 'Un seguro para los años malos.', 'Se cultiva hasta en los balcones.'], coste: [0, 0.005, 0.014], huerta: [0, 8, 15], empresa: [0, -1, -4], m: [{}, {}, { demandaH: 14 }] },
  tienda: { ayuda: true, nombre: 'Ayuda a la tienda pequeña', niveles: ['Nada', 'Un respiro', 'Protegidas'], textos: ['Que compitan.', 'Rebaja en la luz y los papeles.', 'Las grandes cadenas crecen menos y se quejan más.'], coste: [0, 0.006, 0.017], comercio: [0, 7, 13], vecinos: [0, 1, 2], empresa: [0, -4, -8] },
  empresas: { ayuda: true, nombre: 'Ayuda a las grandes empresas', niveles: ['Nada', 'Facilidades', 'Barra libre'], textos: ['Que se las arreglen.', 'Abren más fábricas y las cadenas se quedan.', 'Vienen todas. Los pequeños preguntan por lo suyo.'], coste: [0, 0.011, 0.034], empresa: [0, 8, 15], comercio: [0, -4, -9], vecinos: [0, -2, -6], m: [{}, { demandaT: 8 }, { demandaT: 18 }] },
});

export const PROYECTOS = {
  plansur: { rama: 'El río', col: 0, fila: 0, nombre: 'Desviar el Turia', meses: 14, dinero: 5200, inf: 10, m: {}, g: { vecinos: 8, huerta: -10, madrid: 8 },
    efecto: 'Un cauce nuevo al sur se lleva hasta unos 5.000 m³ por segundo. El viejo se queda sin agua. Si un día viene más, se saldrá por el sur.', real: 'Es el Plan Sur, hecho tras la riada de 1957. El cauce nuevo se inauguró el 22 de diciembre de 1969.' },
  cesion: { rama: 'El río', col: 0, fila: 1, pide: ['plansur'], nombre: 'Reclamar el cauce viejo', meses: 14, dinero: 900, inf: 30, madrid: 40, m: { calidad: 1 }, g: { vecinos: 8, madrid: -6 },
    efecto: 'Madrid cede el cauce seco a la Zona. Después decides qué se hace con él.', real: 'El Estado cedió el cauce viejo a la ciudad con un decreto de diciembre de 1976.' },
  jardin: { rama: 'El río', col: 0, fila: 2, pide: ['cesion'], contra: ['via'], nombre: 'Un jardín de punta a punta', meses: 16, dinero: 4800, inf: 40, m: { valor: 0.09, calidad: 7, gasto: 60 }, g: { vecinos: 16, empresa: -8 },
    efecto: 'Todo el cauce se vuelve verde: barrios más queridos y suelo más caro. Cuesta 60.000 pts al mes.', real: 'Los vecinos lo pidieron con el lema «El llit del Túria és nostre i el volem verd».' },
  via: { rama: 'El río', col: 1, fila: 2, pide: ['cesion'], contra: ['jardin'], nombre: 'Autopista por el cauce', meses: 14, dinero: 7000, inf: 30, m: { coches: 0.72, valor: -0.06, calidad: -5, puerto: 1.3 }, g: { vecinos: -20, empresa: 14, madrid: 8 },
    efecto: 'Quita más de una cuarta parte de los coches de las calles, pero los barrios del río pierden.', real: 'Estuvo planeada de verdad: la reforma del plan de 1971 dibujaba una vía de 28 metros de ancho. No se hizo.' },

  feria: { rama: 'Trabajo', col: 2, fila: 0, nombre: 'Feria del Mueble', meses: 6, dinero: 900, inf: 15, m: { mundo_mueble: 1.25, demandaT: 18 }, g: { empresa: 10, comercio: 4 },
    efecto: 'Los muebles se venden fuera un 25 % más caros y se abren más talleres.', real: 'La primera Feria Española del Mueble, Madera y Mimbre se celebró en Valencia en 1963.' },
  puerto: { rama: 'Trabajo', col: 2, fila: 1, pide: ['feria'], nombre: 'Puerto franco', meses: 12, dinero: 4600, inf: 25, m: { puerto: 2.4, mundo_naranja: 1.12, camiones: 1.25, empleo: 1.25 }, g: { empresa: 12, vecinos: -5 },
    efecto: 'Más trabajo y más ingresos por lo que se exporta. También más camiones… y más contrabando.', real: 'El puerto creció sobre el mar durante todo el siglo XX. El puerto franco y sus fechas son inventados.' },
  proteger: { rama: 'Trabajo', col: 3, fila: 0, contra: ['recalificar'], nombre: 'Proteger la huerta', meses: 5, dinero: 400, inf: 25, m: { cosecha: 1.2, demandaH: 22, horchata: 1.6, valor: 0.02 }, g: { huerta: 24, vecinos: 4, empresa: -14 },
    efecto: 'Cosechas un 20 % mejores y más horchata. Los constructores se enfadan.', real: 'Proteger la huerta es un debate que sigue vivo. Una medida así no existió en los años 60.' },
  recalificar: { rama: 'Trabajo', col: 4, fila: 0, contra: ['proteger'], nombre: 'Abrir la huerta a las obras', meses: 5, dinero: 400, inf: 20, m: { obras: 1.45, demandaV: 26, demandaT: 14, alturas: 1, cosecha: 0.85 }, g: { huerta: -28, empresa: 22 },
    efecto: 'Se construye mucho más deprisa y más alto. La huerta produce menos.', real: 'En los 60 y 70 la ciudad creció sobre su huerta con grandes bloques.' },
  politecnico: { rama: 'Trabajo', col: 3, fila: 1, pideUno: ['proteger', 'recalificar'], nombre: 'Una politécnica', meses: 10, dinero: 2200, inf: 30, m: { mundo_mueble: 1.1, calidad: 2 }, g: { vecinos: 8, empresa: 6, huerta: -6 },
    efecto: 'Permite construir la Escuela Politécnica, que trae estudiantes y técnicos.', real: 'El Instituto Politécnico Superior se creó en 1968 y pasó a ser universidad (la UPV) en 1971.' },

  mercado: { rama: 'La ciudad', col: 5, fila: 0, nombre: 'Levantar el Mercado Central', meses: 15, dinero: 3600, inf: 20, m: { ventas: 1.08, horchata: 1.3, turismo: 45, calidad: 3 }, g: { comercio: 16, huerta: 8, vecinos: 6 },
    efecto: 'El primer monumento de la Zona. Crea un segundo centro, junto al río: el suelo de su alrededor vale mucho más.', real: 'Lo proyectaron Alejandro Soler March y Francisco Guardia Vial, y se inauguró en 1928. Aquí está en su sitio real.' },
  buses: { rama: 'La ciudad', col: 6, fila: 0, nombre: 'Autobuses modernos', meses: 6, dinero: 1200, inf: 15, m: { bus: 1.4 }, g: { vecinos: 7, comercio: 4 },
    efecto: 'Tus líneas de autobús atraen un 40 % más de viajeros.', real: 'La Valencia real cambió sus tranvías por autobuses hasta 1970. El tranvía volvió en 1994.' },
  viviendas: { rama: 'La ciudad', col: 6, fila: 1, pide: ['buses'], nombre: 'Viviendas protegidas', meses: 8, dinero: 2600, inf: 20, m: { demandaV: 24, calidad: 4, gasto: 40 }, g: { vecinos: 14, empresa: 4 },
    efecto: 'Llegan más familias y viven mejor. Baja la presión por la falta de casas. Cuesta 40.000 pts al mes.', real: 'Tras la riada de 1957 se levantaron barrios como la Fuensanta (1959). Eran casas pequeñas y con pocos servicios.' },
  salerpoble: { rama: 'La ciudad', col: 5, fila: 1, pide: ['mercado'], contra: ['salerurba'], nombre: 'El Saler, para el pueblo', meses: 6, dinero: 600, inf: 35, m: { calidad: 4, turismo: 35 }, g: { vecinos: 14, empresa: -12, madrid: -8 },
    efecto: 'La playa y el bosque quedan para todos. La Albufera respira.', real: 'La campaña «El Saler per al poble» reunió unas 15.700 firmas en 1974.' },
  salerurba: { rama: 'La ciudad', col: 4, fila: 1, pide: ['mercado'], contra: ['salerpoble'], nombre: 'Urbanizar El Saler', meses: 8, dinero: 1300, inf: 15, m: { turismo: 170, calidad: -3 }, g: { vecinos: -14, empresa: 16, madrid: 6 },
    efecto: 'Hoteles y apartamentos junto a la Albufera: mucho dinero y mucho enfado.', real: 'La urbanización empezó de verdad y se paró en parte por las protestas.' },

  trengrau: { rama: 'Trenes y vuelos', col: 7, fila: 0, cap: 'tren', nombre: 'El tren al Grau', meses: 8, dinero: 3200, inf: 14, via: true, m: { puerto: 1.2, camiones: 0.9, empleo: 1.05 }, g: { empresa: 9, comercio: 5, huerta: -4 },
    efecto: 'Una estación junto a la muralla y vía hasta el puerto, solo para mercancías. Cargar un barco sale más barato y hay menos camiones.', real: 'El primer tren unió el Grau y Valencia el 21 de marzo de 1852. Llevaba viajeros y mercancías, y fue de los primeros de España.' },
  viajeros: { rama: 'Trenes y vuelos', col: 7, fila: 1, pide: ['trengrau'], nombre: 'Trenes de viajeros', meses: 6, dinero: 1500, inf: 12, m: { coches: 0.95, turismo: 22, demandaV: 6, calidad: 1 }, g: { vecinos: 8, comercio: 6 },
    efecto: 'Vagones de tercera, bocadillos y maletas de cartón. Llega gente y sale alguno menos en coche.', real: 'La Estació del Nord, la de las naranjas en la fachada, se inauguró en 1917.' },
  trensur: { rama: 'Trenes y vuelos', col: 8, fila: 1, pide: ['trengrau'], nombre: 'Vía a Madrid por Almansa', meses: 12, dinero: 4600, inf: 26, via: true, m: { demandaT: 8 }, g: { empresa: 8, madrid: 8, huerta: -6 },
    efecto: 'Tus productos van en tren al resto de España y las materias llegan más baratas.', real: 'La línea llegó a Xàtiva en 1854 y enlazó con Madrid por Almansa en 1859.' },
  trencosta: { rama: 'Trenes y vuelos', col: 7, fila: 2, pide: ['trengrau'], nombre: 'Vía de la costa, a Francia', meses: 12, dinero: 5400, inf: 30, via: true, m: { mundo_naranja: 1.06, turismo: 25 }, g: { empresa: 7, huerta: 6, catalunya: 7, europa: 4 },
    efecto: 'La naranja llega a Francia y Alemania en vagones. Los trenes salen al norte junto al mar.', real: 'La línea de la costa unió Valencia y Tarragona en 1867. En la frontera había que cambiar de tren: las vías españolas son más anchas.' },
  aeropuerto: { rama: 'Trenes y vuelos', col: 8, fila: 2, cap: 'aeropuerto', nombre: 'Un aeródromo', meses: 12, dinero: 4800, inf: 32, m: { turismo: 70, empleo: 1.06 }, g: { comercio: 9, empresa: 6, huerta: -7, eeuu: 4 },
    efecto: 'Una pista entre campos al oeste. Turistas, correo y algún cargamento de seda.', real: 'El aeródromo de Manises se inauguró en marzo de 1933 y tuvo línea regular con Madrid desde septiembre de 1934.' },
  internacional: { rama: 'Trenes y vuelos', col: 8, fila: 3, pide: ['aeropuerto'], pob: 9000, nombre: 'Vuelos al extranjero', meses: 10, dinero: 6800, inf: 40, m: { turismo: 170, calidad: -1, ventas: 1.03 }, g: { comercio: 12, europa: 8, vecinos: -3 },
    efecto: 'Terminal nueva y aviones de media Europa. Mucho turismo, algo de ruido y el triple de carga.', real: 'El aeropuerto de Manises se abrió al tráfico internacional en 1946.' },
  terminal: { rama: 'Trenes y vuelos', col: 7, fila: 3, desde: 1980, pide: ['internacional'], pob: 14000, nombre: 'Terminal de cristal', meses: 14, dinero: 16000, inf: 42, m: { turismo: 230, empleo: 1.03, calidad: -1 }, g: { comercio: 10, empresa: 8, vecinos: -3 },
    efecto: 'Pasarelas hasta el avión y placas solares en el tejado. Más turistas y el doble de carga.', real: 'Manises estrenó terminal de pasajeros en 1983, con paneles solares.' },
  regional: { rama: 'Trenes y vuelos', col: 7, fila: 4, desde: 2003, pide: ['terminal'], pob: 24000, nombre: 'Ampliar la terminal', meses: 16, dinero: 42000, inf: 48, m: { turismo: 300, empleo: 1.03, calidad: -1 }, g: { comercio: 10, empresa: 10, vecinos: -5 },
    efecto: 'Cubierta blanca de ola, aparcamiento de cuatro plantas y puertas nuevas. Vuelos baratos a todas partes.', real: 'La terminal se amplió en 2007 y otra vez en 2012, con un edificio más y veinte mostradores nuevos.' },

  partido: { rama: 'Democracia', col: 3, fila: 3, desde: 1974, nombre: 'Fundar tu propio partido', meses: 8, dinero: 700, inf: 30, m: { votos: 1.16 }, g: { madrid: -8 },
    efecto: 'Llegas a las elecciones con carteles, locales y gente. Sacarás un 16 % más de votos.', real: 'Los partidos se legalizaron entre 1976 y 1977. El tuyo es inventado.' },
};

export const ORDENANZAS = {
  noche: { nombre: 'Reparto de noche', inf: 20, m: { camiones: 0.62, calidad: -1.5 }, g: { comercio: -4 }, texto: 'Un 38 % menos de camiones de día. Más ruido al dormir.' },
  inspeccion: { nombre: 'Inspección de cuentas', inf: 25, m: { obras: 0.9, limpieza: 1, gasto: 14 }, g: { empresa: -7, vecinos: 4 }, texto: 'La corrupción baja cada mes. Las obras van algo más lentas.' },
  horchaterias: { nombre: 'Horchata y mercadillos', inf: 15, m: { horchata: 1.6, ventas: 1.04, gasto: 8 }, g: { comercio: 4, huerta: 5 }, texto: 'Se bebe más horchata y se vende algo más.' },
  comedores: { nombre: 'Comedores escolares', inf: 20, m: { calidad: 3, servicios: 1.18 }, g: { vecinos: 7 }, texto: 'Los barrios viven mejor. Los servicios cuestan un 18 % más.' },
  alturas: { nombre: 'Permitir más alturas', inf: 20, m: { alturas: 1, calidad: -2 }, g: { empresa: 9, vecinos: -6 }, texto: 'Se puede construir un nivel más alto de lo que marca cada zona.' },
  cosechas: { nombre: 'Seguro de cosechas', inf: 15, m: { demandaH: 12, gasto: 18 }, g: { huerta: 10 }, texto: 'Las heladas hacen la mitad de daño a la huerta.' },
};

// Personas reales: solo cargos y fechas. El efecto de cada etapa es inventado.
export const MADRID = [
  { hasta: 1969 * 12 + 9, nombre: 'Laureano López Rodó', cargo: 'al frente del Plan de Desarrollo', hecho: 'Dirigía la Comisaría del Plan desde 1962. El primer Plan empezó en enero de 1964.', ventaja: 'Los planes dan dinero: 40.000 pts más al mes.', m: { ayuda: 40 } },
  { hasta: 1973 * 12 + 11, nombre: 'Luis Carrero Blanco', cargo: 'vicepresidente y, en 1973, presidente del Gobierno', hecho: 'Fue presidente desde junio de 1973 hasta que ETA lo asesinó el 20 de diciembre de ese año.', ventaja: 'Las libertades molestan más en Madrid.', m: { madridMeta: -3 } },
  { hasta: 1976 * 12 + 6, nombre: 'Carlos Arias Navarro', cargo: 'presidente del Gobierno', hecho: 'Gobernó entre 1974 y julio de 1976. Anunció la muerte de Franco por televisión.', ventaja: 'Madrid está a sus cosas: todo cambia más despacio.', m: {} },
  { hasta: 1981 * 12 + 1, nombre: 'Adolfo Suárez', cargo: 'presidente del Gobierno desde julio de 1976', hecho: 'Llevó la reforma hasta las elecciones de junio de 1977 y las ganó.', ventaja: 'Las libertades ya no molestan en Madrid.', m: { madridMeta: 14 } },
  { hasta: 1982 * 12 + 11, nombre: 'Leopoldo Calvo-Sotelo', cargo: 'presidente del Gobierno desde febrero de 1981', hecho: 'Su votación de investidura fue la que interrumpió el golpe del 23 de febrero.', ventaja: 'Madrid mira más a la OTAN que a ti.', m: { madridMeta: 10 } },
  { hasta: 1996 * 12 + 4, nombre: 'Felipe González', cargo: 'presidente del Gobierno desde diciembre de 1982', hecho: 'Con él España entró en la Comunidad Europea, en 1986. Gobernó hasta mayo de 1996.', ventaja: 'Hay dinero para obras: 70.000 pts más al mes.', m: { madridMeta: 14, ayuda: 70 } },
  { hasta: 2004 * 12 + 3, nombre: 'José María Aznar', cargo: 'presidente del Gobierno desde mayo de 1996', hecho: 'Ganó las elecciones de marzo de 1996.', ventaja: 'Se construye más deprisa.', m: { madridMeta: 12, obras: 1.08 } },
  { hasta: 2011 * 12 + 11, nombre: 'José Luis Rodríguez Zapatero', cargo: 'presidente del Gobierno desde abril de 2004', hecho: 'Con él se reformaron varios estatutos de autonomía, el valenciano entre ellos, en 2006.', ventaja: 'Más comprensión con las autonomías.', m: { madridMeta: 16 } },
  { hasta: 2018 * 12 + 5, nombre: 'Mariano Rajoy', cargo: 'presidente del Gobierno desde diciembre de 2011', hecho: 'Gobernó durante los años de recortes. Una moción de censura lo sacó en junio de 2018.', ventaja: 'Madrid aprieta: 40.000 pts menos al mes.', m: { madridMeta: 8, ayuda: -40 } },
  { hasta: 2027 * 12, nombre: 'Pedro Sánchez', cargo: 'presidente del Gobierno desde junio de 2018', hecho: 'Llegó con la primera moción de censura que salió adelante en democracia.', ventaja: 'Llegan fondos europeos: 40.000 pts más al mes.', m: { madridMeta: 12, ayuda: 40 } },
  { hasta: Infinity, nombre: 'Alguien que aún no conoces', cargo: 'al frente de un Gobierno inventado', hecho: 'De aquí en adelante todo es inventado: el futuro no está escrito.', ventaja: 'Ninguna. Ni para bien ni para mal.', m: { madridMeta: 8 } },
];
export const enMadrid = (mes) => MADRID.find((a) => mes < a.hasta);

// Árbol de fiestas: no ocupa tu proyecto en marcha. Se desbloquea al momento, cuando hay gente y ganas.
export const FIESTAS = {
  teleclub: { col: 4, fila: 0, nombre: 'Un teleclub', pob: 300, dinero: 60, inf: 10, m: { calidad: 1 }, g: { vecinos: 5 },
    efecto: 'Una tele, veinte sillas y todo el pueblo opinando.', real: 'Los teleclubs se extendieron por los pueblos de España en los años 60.' },
  cine: { col: 4, fila: 1, pide: ['teleclub'], nombre: 'Cine de verano', pob: 800, dinero: 160, inf: 15, m: { calidad: 1, ventas: 1.02 }, g: { vecinos: 5, comercio: 3 },
    efecto: 'Pantalla en la pared, pipas y silla de casa. Las películas llegan recortadas.', real: 'Los cines de verano eran habituales en los barrios y pueblos valencianos.' },
  casal: { col: 4, fila: 2, pide: ['cine'], nombre: 'Casa de cultura', pob: 2000, dinero: 500, inf: 25, m: { calidad: 2, gasto: 8, influencia: 1.05 }, g: { vecinos: 8, catalunya: 2 },
    efecto: 'Biblioteca, teatro y reuniones que en Madrid no terminan de gustar.', real: 'Inventada, aunque muchos pueblos abrieron las suyas en esas décadas.' },
  fallas: { col: 1, fila: 0, nombre: 'Plantar la primera falla', pob: 1000, dinero: 150, inf: 12, m: { ventas: 1.02 }, g: { vecinos: 8, comercio: 6 },
    efecto: 'Cada marzo se planta una falla en la plaza de Patraix, y decides cómo se celebra.', real: 'Las Fallas se queman la noche del 19 de marzo, San José.' },
  mascleta: { col: 0, fila: 1, pide: ['fallas'], nombre: 'Mascletà al mediodía', pob: 1300, dinero: 200, inf: 15, m: { ventas: 1.03, calidad: 1 }, g: { vecinos: 5, comercio: 4 },
    efecto: 'Ruido, humo y todo el mundo contento. Las tiendas venden un 3 % más.', real: 'La mascletà es música hecha con pólvora: se escucha más que se mira.' },
  ninot: { col: 1, fila: 1, pide: ['fallas'], nombre: 'Indultar un ninot', pob: 1300, dinero: 100, inf: 15, m: { influencia: 1.08 }, g: { vecinos: 4 },
    efecto: 'La gente vota qué figura se salva del fuego. Ganas un 8 % más de influencia: saber reírse ayuda.', real: 'El primer ninot indultado de la historia real fue el de 1934.' },
  bous: { col: 2, fila: 1, pide: ['fallas'], nombre: 'Bous al carrer', pob: 1700, dinero: 250, inf: 20, m: { ventas: 1.03, bous: 1 }, g: { vecinos: 6, comercio: 8, huerta: 8 },
    efecto: 'Toros por las calles del pueblo en verano. Gusta mucho en la huerta, pero a veces acaba mal.', real: 'Los bous al carrer siguen siendo fiesta en muchos pueblos valencianos, y también un debate.' },
  pilota: { col: 3, fila: 1, nombre: 'Un trinquet de pilota', pob: 1500, dinero: 350, inf: 15, m: { calidad: 1.5 }, g: { huerta: 7, vecinos: 5, catalunya: 2 },
    efecto: 'Tardes de pilota y apuestas en voz baja. Los barrios viven algo mejor.', real: 'El trinquet de Pelayo, en Valencia, funciona desde el siglo XIX.' },
  embolat: { col: 2, fila: 2, pide: ['bous'], nombre: 'Bou embolat', pob: 2600, dinero: 300, inf: 20, m: { turismo: 15, comercioMeta: 3 }, g: { huerta: 6, comercio: 5, europa: -5 },
    efecto: 'De noche y con fuego en los cuernos. Atrae curiosos y espanta a media Europa.', real: 'Es una de las formas tradicionales de los bous al carrer, y de las más criticadas.' },
  julio: { col: 3, fila: 2, pide: ['pilota'], nombre: 'Feria de Julio', pob: 3000, dinero: 600, inf: 25, m: { turismo: 30, ventas: 1.03 }, g: { comercio: 9, vecinos: 6 },
    efecto: 'Conciertos, fuegos y Batalla de Flores para que la gente no se vaya en verano.', real: 'La Feria de Julio de Valencia nació en 1871 y su Batalla de Flores en 1891.' },
  mundo: { col: 0.5, fila: 2, pide: ['mascleta', 'ninot'], nombre: 'Fallas para el mundo', pob: 9000, dinero: 1200, inf: 40, m: { turismo: 110 }, g: { comercio: 12, europa: 10, eeuu: 5, vecinos: -3 },
    efecto: 'Trenes y aviones llenos en marzo. Mucho dinero y ni una cama libre.', real: 'La Unesco declaró las Fallas Patrimonio de la Humanidad en 2016.' },
};

// La Zona y el mundo. «m» dice qué cambia cuando la relación es muy buena (100) o muy mala (0); con 50 no cambia nada.
export const EXTERIOR = {
  europa: { nombre: 'Europa', quiere: 'libertades y buen comercio', efecto: 'Compra tu naranja y tu arroz más caros, o más baratos.', m: { mundo_naranja: 0.24, mundo_arroz: 0.24 } },
  eeuu: { nombre: 'Estados Unidos', quiere: 'orden y sitio para sus empresas', efecto: 'Sus inversiones abren más talleres, o menos.', m: { demandaT: 24 } },
  catalunya: { nombre: 'Cataluña', quiere: 'comercio, y que se respete la lengua', efecto: 'Es tu vecina: si va bien, tus tiendas venden más.', m: { ventas: 0.12 } },
  euskadi: { nombre: 'País Vasco', quiere: 'aliados frente a Madrid', efecto: 'Su acero abarata tus calles, o las encarece.', m: { costeCalle: -0.3 } },
};
export const VERBENA = { dinero: 60, puntos: 8, meses: 5 }; // se puede repetir
export const MISION = { dinero: 150, inf: 15, meses: 8, sube: 11 };

// Lo que se pacta con el Gobierno en 1979. Es inventado: la Valencia real aprobó su estatuto en 1982.
export const AUTONOMIA = {
  concierto: { nombre: 'Concierto económico propio', texto: 'Cobras todos los impuestos y pagas a Madrid una parte fija.', m: { recaudacion: 1.16, gasto: 260, influencia: 1.15 } },
  estatuto: { nombre: 'Estatuto de autonomía', texto: 'Mandas en lo tuyo y Madrid reparte el dinero.', m: { ayuda: 90, influencia: 1.05 } },
  provincia: { nombre: 'Delegación de Madrid', texto: 'Mucho dinero de Madrid y poca voz.', m: { ayuda: 280, influencia: 0.65, vecinosMeta: -5 } },
};


export const PARTIDOS = {
  tuyo: { nombre: 'Unió de la Zona', color: '#1b3f8b', texto: 'el tuyo' },
  vecinos: { nombre: 'Esquerra dels Barris', color: '#c0341d', texto: 'vecinos y obreros' },
  comercio: { nombre: 'Cercle Mercantil', color: '#e0a11b', texto: 'tiendas y talleres' },
  huerta: { nombre: 'Unió Llauradora', color: '#2e8540', texto: 'la huerta' },
};
export const ESCANOS = 99, MAYORIA = 50;

/** Reparte 99 escaños según el apoyo de cada grupo (ley D'Hondt). */
export function repartirEscanos(grupos, tiron = 1, pesos = null) {
  const votos = { tuyo: 0, vecinos: 0, comercio: 0, huerta: 0 };
  for (const [k, g] of Object.entries(GRUPOS)) {
    const peso = pesos?.[k] ?? g.peso, mio = Math.max(0.03, Math.min(0.92, ((grupos[k] - 18) / 70) * tiron)) * peso;
    votos.tuyo += mio; votos[k === 'empresa' ? 'comercio' : k] += peso - mio;
  }
  const e = { tuyo: 0, vecinos: 0, comercio: 0, huerta: 0 };
  for (let i = 0; i < ESCANOS; i++) { const k = Object.keys(e).reduce((a, b) => (votos[b] / (e[b] + 1) > votos[a] / (e[a] + 1) ? b : a)); e[k]++; }
  return { votos, escanos: e };
}

/** Planes de ciudad: se pueden repetir. Cuestan según los vecinos que haya y su efecto dura tres años. */
export const PLANES = {
  barrios: { nombre: 'Arreglar un barrio', texto: 'Aceras, portales y farolas. Se vive mejor.', peso: 1, m: { calidad: 3 }, g: { vecinos: 4 } },
  industria: { nombre: 'Modernizar talleres', texto: 'Máquinas nuevas: las fábricas producen más.', peso: 1.1, m: { fabrica: 1.05 }, g: { empresa: 5 } },
  tiendas: { nombre: 'Vestir los comercios', texto: 'Toldos, escaparates y rótulos. Se vende más.', peso: 0.8, m: { ventas: 1.05 }, g: { comercio: 5 } },
  huerta: { nombre: 'Limpiar las acequias', texto: 'El agua llega a todos los campos: más cosecha.', peso: 0.7, m: { cosecha: 1.08 }, g: { huerta: 5 } },
  aire: { nombre: 'Menos humo y menos ruido', texto: 'Filtros en las chimeneas y asfalto que no retumba.', peso: 1.2, m: { humo: 0.9, ruido: 0.92 }, g: { vecinos: 3 } },
};
export const PLAN = { puntos: 24, espera: 6, dura: 36, pob: 2500 };
