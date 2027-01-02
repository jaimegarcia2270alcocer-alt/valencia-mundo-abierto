// Cómo avanza la historia: décadas que se llenan gastando puntos, y logros que abren cosas nuevas.
import { mejorable } from './mejoras.js';
export const INICIO = 1964 * 12;
export const PUNTOS = {
  desarrollo: { nombre: 'Desarrollo', color: '#e8730c', gana: 'produciendo más: cuenta el PIB', gasta: 'proyectos, terreno y ayudas a la industria' },
  politica: { nombre: 'Política', color: '#1b3f8b', gana: 'con el apoyo de la gente', gasta: 'ministros, normas, ordenanzas y viajes' },
  sociedad: { nombre: 'Sociedad', color: '#2e8540', gana: 'con barrios agradables y servicios', gasta: 'fiestas y vida de barrio' },
};
/** La historia va más despacio que la ciudad: de cada cinco meses que vives, pasan tres como mucho. Así da tiempo a gestionar y a vivir cada suceso. */
export const PASO = 0.6, LARGA = 1.25;
export const DECADAS = [
  { nombre: 'Años 60', lema: 'El control es total. Es el momento de levantar una ciudad.', desde: INICIO, hasta: 1970 * 12, meta: { desarrollo: 130, politica: 120, sociedad: 90 } },
  { nombre: 'Años 70', lema: 'Se acerca el final de Franco. Lo que hayas hecho decidirá qué puedes hacer tú.', desde: 1970 * 12, hasta: 1980 * 12, meta: { desarrollo: 210, politica: 210, sociedad: 150 } },
  { nombre: 'Años 80', lema: 'Democracia y autonomía recién estrenadas.', desde: 1980 * 12, hasta: 1990 * 12, meta: { desarrollo: 260, politica: 260, sociedad: 190 } },
  { nombre: 'Años 90', lema: 'Europa, obras grandes y tranvías. La ciudad se mira al espejo.', desde: 1990 * 12, hasta: 2000 * 12, meta: { desarrollo: 320, politica: 300, sociedad: 230 } },
  { nombre: 'Años 2000', lema: 'Dinero barato, grúas y grandes eventos. ¿Qué puede salir mal?', desde: 2000 * 12, hasta: 2010 * 12, meta: { desarrollo: 340, politica: 320, sociedad: 250 } },
  { nombre: 'Años 2010', lema: 'La resaca. Recortes, plazas llenas y bicis.', desde: 2010 * 12, hasta: 2020 * 12, meta: { desarrollo: 350, politica: 340, sociedad: 270 } },
  { nombre: 'Años 2020', lema: 'Pantallas, agua y alquileres. Y una pregunta que vuelve: qué quiere ser la Zona.', desde: 2020 * 12, hasta: 2027 * 12, meta: { desarrollo: 260, politica: 260, sociedad: 200 } },
  { nombre: 'El futuro', lema: 'Desde aquí nadie ha estado. Todo lo que pase es inventado, y lo decides tú.', desde: 2027 * 12, hasta: 2040 * 12, meta: { desarrollo: 360, politica: 360, sociedad: 280 } },
  // no hay final: las décadas siguen viniendo
  ...['El mar está más cerca y los nietos de los primeros vecinos discuten las mismas calles.', 'Las máquinas trabajan, y la gente busca qué hacer los martes.', 'La sombra vale más que el suelo.', 'Nadie recuerda por qué aquella rotonda tiene un olivo.', 'Se restauran los primeros bloques baratos. Ahora son patrimonio.', 'La ciudad ya es más vieja que cualquiera de sus vecinos.', 'Otra vez dicen que esto lo arreglan en cuatro días.'].flatMap((lema, i, l) => [0, 1, 2].map((v) => [2040 + (i + v * l.length) * 10, lema])).sort((a, b) => a[0] - b[0]).map(([a, lema]) => ({ nombre: `Años ${a}`, lema, desde: a * 12, hasta: (a + 10) * 12, meta: { desarrollo: 360, politica: 360, sociedad: 280 } })),
];

for (const D of DECADAS) for (const k in D.meta) D.meta[k] = Math.round((D.meta[k] * LARGA) / 5) * 5;

/** pob: vecinos. pib: millones de pesetas al año. cap: pesetas por persona al año. abre: qué se desbloquea. */
export const LOGROS = [
  { id: 'v40', pob: 40, nombre: 'Los primeros vecinos', da: 100, abre: ['zona2', 'vecinos', 'expropiar'], texto: 'Ya puedes pintar comercios. Y en Vecinos conocerás a algunos.' },
  { id: 'p4', pib: 4, nombre: 'La sedera a pleno ritmo', da: 150, abre: ['zona3'], texto: 'Ya puedes pintar industria.' },
  { id: 'v150', pob: 150, nombre: 'Una aldea', da: 150, abre: ['servicio', 'escuela', 'parque', 'historia'], texto: 'Servicios: escuela y jardín de barrio.' },
  { id: 'v300', pob: 300, nombre: 'Un pueblecito', da: 200, abre: ['politica', 'clases', 'socorro'], texto: 'Política: nombra ministros y cambia normas. Eliges para quién son las casas. Y casa de socorro.' },
  { id: 'p15', pib: 15, nombre: 'Quince millones al año', da: 200, abre: ['terreno', 'semaforo'], texto: 'Compra de terreno y semáforos.' },
  { id: 'v500', pob: 500, nombre: 'Un pueblo', da: 250, abre: ['d2', 'ambulatorio', 'guarderia'], texto: 'Densidad media, ambulatorio y guardería.' },
  { id: 'v750', pob: 750, nombre: 'Un pueblo con prisa', da: 250, abre: ['proyectos', 'trafico'], texto: 'Proyectos y mapa del tráfico.' },
  { id: 'p32', pib: 32, nombre: 'La Zona arranca', da: 300, abre: ['calle2', 'rotonda', 'deposito', 'salto', 'bomberos'], texto: 'Avenidas, rotondas, depósito de agua, salto de agua y bomberos.' },
  { id: 'v1000', pob: 1000, nombre: 'Mil vecinos', da: 300, abre: ['fiestas', 'mercado', 'oficios', 'barrio'], texto: 'Fiestas, mercado de barrio, escuela de oficios y oficina de barrio.' },
  { id: 'v1500', pob: 1500, nombre: 'Media villa', da: 300, abre: ['e2', 'e3', 'bus', 'peatonal', 'camping', 'colocacion'], texto: 'Vivienda cara y de lujo, autobuses, calles peatonales, camping y oficina de empleo.' },
  { id: 'p60', pib: 60, nombre: 'Sesenta millones', da: 400, abre: ['ramos', 'subestacion', 'niveles'], texto: 'Puentes, pasos elevados y túneles. Y ayudas a un ramo de la industria y subestación.' },
  { id: 'v2200', pob: 2200, nombre: 'Una villa', da: 400, abre: ['mundo', 'vella', 'comisaria', 'correos'], texto: 'Comisaría y Correos. Mundo: tu relación con los de fuera. Y se vende la Ciutat Vella: cómprala en Terreno.' },
  { id: 'v3000', pob: 3000, nombre: 'Una pequeña ciudad', da: 500, abre: ['d3', 'biblioteca', 'deporte', 'instituto', 'aparcamiento', 'adultos'], texto: 'Densidad alta e instituto. Y, cuando llegue su época, biblioteca, polideportivo, escuela de adultos y aparcamiento de pago.' },
  { id: 'p130', pib: 130, nombre: 'Una economía de verdad', da: 600, abre: ['termica', 'bombeo'], texto: 'Central térmica y estación de bombeo.' },
  { id: 'c45', cap: 45000, minimo: 800, nombre: 'Más ricos que la media', da: 500, abre: [], texto: 'Cada vecino produce más de 45.000 pesetas al año, algo por encima de la España de 1964.' },
  { id: 'p220', pib: 220, nombre: 'Doscientos veinte millones', da: 800, abre: ['calle3', 'estadio', 'hacienda'], texto: 'Grandes vías, estadio y Delegación de Hacienda.' },
  { id: 'v6000', pob: 6000, nombre: 'Seis mil vecinos', da: 800, abre: ['potabilizadora', 'hospital', 'juzgado', 'residencia', 'conservatorio'], texto: 'Patraix ya no se reconoce. Hospital, potabilizadora, juzgados, conservatorio y residencia de mayores.' },
  { id: 'v10000', pob: 10000, nombre: 'Diez mil vecinos', da: 1200, abre: ['incineradora', 'materno', 'clinica', 'casino'], texto: 'En Madrid empiezan a mirar el mapa. Hospital materno, clínica privada y, cuando toque, casino y luz con la basura.' },
  { id: 'v20000', pob: 20000, nombre: 'Veinte mil vecinos', da: 2000, abre: ['gas', 'mental', 'congresos'], texto: 'Esto ya no lo arregla nadie en cuatro días. Más adelante, salud mental, palacio de congresos y central de gas.' },
  { id: 'e_falla', suceso: 'fallas', nombre: 'La primera falla', da: 200, abre: [], texto: 'Ha ardido entera y nadie ha salido ardiendo.' },
  { id: 'e_vella', suceso: 'vella', nombre: 'La Ciutat Vella es tuya', da: 200, abre: [], texto: 'Una muralla en ruinas, calles viejas y ni una casa. Toca la muralla para decidir qué haces con ella.' },
  { id: 'e_muralla', suceso: 'muralla', nombre: 'La muralla entera en pie', da: 1500, abre: [], texto: 'En 1865 la tiraron para dar trabajo a los parados. Aquí no.' },
  { id: 'e_riada', suceso: 'riada', nombre: 'Sobrevivir a la riada', da: 300, abre: [], texto: 'El barro se va. La mancha en la pared, no.' },
];
export const CERRADO = new Set(LOGROS.flatMap((l) => l.abre));
export const quienAbre = (k) => LOGROS.find((l) => l.abre.includes(k));
export const pideLogro = (l) => (l.pob ? `${l.pob.toLocaleString('es', { useGrouping: 'always' })} vecinos` : l.pib ? `PIB de ${l.pib} millones` : l.cap ? '45.000 pts por persona' : 'un suceso');

/** Capítulos: las piezas grandes de la economía se presentan de una en una, con unos meses entre ellas. cuando(P): si ya viene a cuento. */
export const ESPERA_CAPITULO = 5;
export const COMPLEJIDAD = [['Sencilla', 'El comercio se lleva solo: sin aranceles, líneas, comarcas ni empresas. Precios tranquilos.'], ['Media', 'Todo, presentado poco a poco.'], ['Completa', 'Precios que saltan, préstamos más caros si debes mucho y todas las cifras a la vista.']];
export const SOLO = new Set(['comarcas', 'rutas', 'empresas', 'aranceles', 'tratados']); // en «Sencilla» esto se lleva solo
export const CAPITULOS = [
  { id: 'compra', titulo: 'Compramos la comida fuera', cuando: (P) => P.pob >= 220, ir: ['eco', 'comercio'], boton: 'Ver qué compramos',
    texto: (P) => `La sedera trabaja, la gente come y tu huerta no da para todos: de cada 100 pesetas de comida, solo ${Math.round(P.despensa() * 100)} salen de aquí.`, idea: 'Pinta huerta. La tierra del norte es la mejor para verdura, la del sur para arroz y la del oeste para naranja: al elegir Huerta verás el mapa de la tierra.' },
  { id: 'vida', titulo: '¿Y cómo vive la gente?', cuando: (P) => P.pob >= 420, ir: ['eco', 'vida'], boton: 'Ver cómo viven',
    texto: (P) => `Una cosa es el PIB y otra llegar a fin de mes. Hoy, al ${Math.round(P.vida.ahogo)} % de las familias no le salen las cuentas.`, idea: 'En Economía, Vida, tienes el sueldo mediano, el sueldo real, el reparto (Gini), el alquiler y lo que cuesta la compra.' },
  { id: 'puerto', titulo: 'El puerto está cerrado con llave', cuando: (P) => P.pob >= 700 && P.exporta > 250, ir: ['puerto'], boton: 'Ver el puerto',
    texto: () => 'Los muelles están hechos, las grúas engrasadas y los barcos pasan de largo. En la garita hay un guarda con una llave enorme y un recibo: la puerta de camiones se abre pagando.', idea: 'Paga la puerta y el puerto funciona ese mismo día. Por el Camí del Grau caben pocos camiones: ensánchalo, y abre una línea de barco. Las obras grandes llegan cuando llega el PIB.' },
  { id: 'comarcas', titulo: 'Las comarcas de alrededor', cuando: (P) => P.pob >= 850 && P.pib >= 15, ir: ['eco', 'comarcas'], boton: 'Ver las comarcas',
    texto: () => "L'Horta Nord, la Ribera, el Camp de Túria y Els Serrans quieren vender a la Zona, pero no tienen ni caminos.", idea: 'Pon dinero y puntos de desarrollo en una comarca: su cosecha llega a tu ciudad, y lo que sobre se exporta.' },
  { id: 'mejoras', titulo: 'Esto se queda pequeño', cuando: (P) => P.luna() >= 16 && P.dinero > 900 && !!mejorable(P), ir: ['mejoras'], boton: 'Ver qué se puede mejorar',
    texto: () => 'El encargado de la fábrica de luz ha venido con un plano hecho en una servilleta. Dice que con una máquina más, el doble. La servilleta tiene razón.', idea: 'Toca un edificio público para ver sus mejoras: cada una cuesta dinero, cambia el edificio y da algo más. Con los años, fábricas, tiendas y oficinas se quedan viejas y también se pueden modernizar.' },
  { id: 'rio', titulo: 'El río tiene memoria', cuando: (P) => P.pob >= 1300 && P.luna() >= 40, ir: ['rio'], boton: 'Ver el río',
    texto: () => 'Un viejo de la huerta te enseña una marca en la pared de su casa, a la altura del pecho. «Hasta aquí llegó. Y volverá.» Los técnicos le dan la razón: calculan una crecida para dentro de poco más de un año. Y cada una será mayor que la anterior.', idea: 'En Río: encarga un estudio para ver por dónde entraría el agua, levanta diques en la orilla y cava canales o balsas. Más adelante, desviar el Turia entero. Con la ciudad protegida vienen más empresas.' },
  { id: 'sindicatos', titulo: 'Alguien ha llamado a la puerta', cuando: (P) => P.pob >= 1150 && P.cuenta.taller > 150, ir: ['eco', 'vida'], boton: 'Ver el malestar',
    texto: () => 'Obreros, vecinos y llauradors empiezan a organizarse. Pedirán cosas concretas, y se acordarán de lo que prometas.', idea: 'Si prometes y cumples, baja el malestar. Si no cumples, huelga.' },
  { id: 'orden', titulo: 'La calle se calienta', cuando: (P) => P.pob >= 1300 && P.capitulos.includes('sindicatos') && (P.orden.crimen > 13 || P.vida.gini > 0.385), ir: ['orden'], boton: 'Ver cómo está la calle',
    texto: (P) => `Unos pocos ganan mucho y al ${Math.round(P.vida.ahogo)} % no le llega. Empiezan los robos, y las protestas ya no son tan tranquilas.`, idea: 'En Política, Orden, decides cuánta policía hay, qué órdenes tiene y a quién vigila. Tapar el problema es rápido; arreglarlo es repartir mejor.' },
  { id: 'rutas', titulo: 'Los camiones no dan más', cuando: (P) => P.pob >= 1500 && P.exporta > 700, ir: ['eco', 'rutas'], boton: 'Ver las rutas',
    texto: () => 'Lo que sobra se vende fuera, pero no da igual cómo: la verdura no aguanta un viaje largo, y a Alemania en camión se come la ganancia.', idea: 'En Rutas ves adónde va cada cosa. Cuando los camiones se llenan, todo cuesta más: haz playas de camiones, o piensa en otro medio.' },
  { id: 'empresas', titulo: 'Gente con una idea y poco dinero', cuando: (P) => P.pob >= 1650, ir: ['eco', 'empresas'], boton: 'Ver quién quiere venir',
    texto: () => 'Un exportador de naranja, una camionera y unos hermanos que hacen figuritas preguntan por ti.', idea: 'Traer una empresa cuesta dinero y seis puntos de desarrollo. Cada una cambia algo para siempre.' },
  { id: 'aranceles', titulo: 'Cobrar en la aduana', cuando: (P) => P.pob >= 1950 && P.importa > 900, ir: ['eco', 'comercio'], boton: 'Ver los aranceles',
    texto: () => 'La Zona puede poner aranceles a lo que entra. Protegen lo de aquí y llenan la caja, pero lo paga quien compra.', idea: 'Prueba poco a poco: un arancel a la comida lo nota todo el mundo en el mercado.' },
  { id: 'tren', titulo: 'El tren', cuando: (P) => P.pob >= 2500 && (P.complejidad === 0 || P.capitulos.includes('rutas')), ir: ['proyecto', 'trengrau'], boton: 'Ver los proyectos del tren',
    texto: () => 'En la historia real, el primer tren de estas tierras unió Valencia con el puerto del Grau en 1852, y llegó a enlazar con Madrid en 1859. Aquí no hay nada.', idea: 'Primero la vía al puerto y las mercancías; después Madrid, la costa hacia Francia y los viajeros. Hay que dejar sitio: la vía expropia lo que pise.' },
  { id: 'redluz', titulo: 'La línea pasa lejos', cuando: (P) => P.anyo() >= 1970 && P.pob >= 2400, ir: ['luz'], boton: 'Ver dónde pasa',
    texto: () => 'Hasta hoy la Zona se ha hecho su propia luz. Pero España ya tiene una red, y una línea grande cruza los campos al oeste, a unos tres kilómetros de Patraix. Nadie va a traerla: hay que ir a buscarla.', idea: 'Compra terreno hacia el oeste, pon una subestación de enlace junto a una calle y tiende postes hasta la línea. La luz que te falte se compra; la que te sobre se vende todos los meses.' },
  { id: 'ingenieros', titulo: 'Faltan ingenieros', cuando: (P) => P.anyo() >= 1967 && P.pob >= 3000 && !P.hechos.includes('politecnico') && P.abierto('proyectos'), ir: ['proyecto', 'politecnico'], boton: 'Ver la politécnica',
    texto: () => 'Un taller ha parado tres semanas porque nadie sabía arreglar una máquina suiza. Han llamado a Suiza. Suiza ha colgado.', idea: 'En Política, Proyectos, está la politécnica. De ella saldrán los titulados y, sobre todo, las técnicas nuevas: molinos, placas, nuclear, internet…' },
  { id: 'ciencia', titulo: 'La luz de los laboratorios', cuando: (P) => !!P.sedes.politecnica, ir: ['ciencia'], boton: 'Ver qué se puede investigar',
    texto: () => 'La Politécnica ha abierto. De momento hay pizarras, dos osciloscopios y una cafetera que funciona a ratos. Falta lo importante: gente que investigue.', idea: 'En Ciencia decides cuánto se les paga y qué se investiga. Cada técnica cuesta dinero y puntos de desarrollo, y tarda menos cuantos más investigadores tengas. Sin titulados ni buenos sueldos, no viene nadie.' },
  { id: 'distritos', titulo: 'La ciudad ya no es una sola', cuando: (P) => P.pob >= 3600, ir: ['distritos'], boton: 'Crear un distrito',
    texto: () => 'Lo que va bien junto a la plaza no va bien junto a las fábricas. Puedes dibujar distritos y poner normas distintas en cada uno.', idea: 'Altura máxima, calles tranquilas, filtros en las chimeneas, alquiler con tope, impuesto propio…' },
  { id: 'tratados', titulo: 'Sentarse con los de fuera', cuando: (P) => P.pob >= 4300 && P.abierto('mundo'), ir: ['mundo'], boton: 'Ver los acuerdos',
    texto: () => 'Cada país cobra por dejar entrar tus productos. Con buena relación se puede firmar un acuerdo que lo rebaje.', idea: 'Primero mejora la relación con delegaciones y con tus normas. Después, firma en Mundo.' },
  { id: 'aeropuerto', titulo: 'Un aeródromo en Manises', cuando: (P) => P.pob >= 5600 && P.capitulos.includes('tren'), ir: ['proyecto', 'aeropuerto'], boton: 'Ver el proyecto',
    texto: () => 'Los turistas ya no quieren venir en autobús. En la historia real, el aeródromo de Manises se inauguró en 1933.', idea: 'Trae turistas y saca en un día lo que vale mucho y pesa poco, como la seda.' },
  { id: 'plan', titulo: 'Hay que tener un plan', cuando: (P) => P.pob >= 1800 && P.luna() >= 30, ir: ['eco', 'plan'], boton: 'Ver qué se puede prometer',
    texto: () => 'Desde 1964 España se gobierna con Planes de Desarrollo de cuatro años. La Zona no tiene ninguno y en Madrid empiezan a sospechar que sois felices. Hacienda ha traído cinco carpetas y un solo bolígrafo.', idea: 'En Economía, El Plan. Eliges qué prometes y cuánto, lo pagas cada mes y a los cuatro años se mira si era verdad. Lo cumplido se queda para siempre. Lo demás, también, pero en los bares.' },
  { id: 'rumbo', titulo: 'La Zona coge carácter', cuando: (P) => P.anyo() >= 1966 && P.pob >= 1000 && P.luna() >= 34 && P.abierto('politica'), ir: ['rumbo'], boton: 'Ver cómo es la Zona',
    texto: () => 'Llevas ya un tiempo arreglando esto y empieza a notarse. Según lo que construyes, unos mandan más y otros menos. Y según lo que decides, la gente te va poniendo fama. Nadie la ha votado, pero todos la repiten.', idea: 'En Política, Rumbo, verás quién pesa más, los rasgos que han dejado tus decisiones y lo que se acerca. Las fechas las pone la historia; lo fuerte que te pegue, tú.' },
  { id: 'grupos', titulo: 'Cuatro sillas y una mesa', cuando: (P) => P.capitulos.includes('rumbo') && P.pob >= 1200, ir: ['grupos'], boton: 'Ver quién es quién',
    texto: () => 'Vecinos, tenderos, llauradors e industriales han elegido a alguien que hable por ellos. Se han sentado los cuatro a la misma mesa. Nadie ha salido herido y a eso ya lo llaman pleno.', idea: 'En Política, Grupos, verás quién habla por cada uno, qué quiere y por qué. Y las normas ya se pueden proponer: se discuten, negocias y se votan. Por decreto sigue siendo más rápido, pero escuece.' },
  { id: 'albufera', titulo: 'Se vende un lago', cuando: (P) => P.pob >= 3300 && P.anyo() >= 1966, ir: ['eco', 'lago'], boton: 'Ver el lago',
    texto: () => 'Al sur, pasados los arrozales, hay un lago más grande que la ciudad, con un pueblo de pescadores dentro. Madrid no sabe qué hacer con él. Cuando Madrid no sabe qué hacer con algo, te lo vende.', idea: 'En Economía, Albufera. Compruébalo antes: hay barcas, playa y pinar, pero también pescadores, arroceros y vecinos de El Saler que no se ponen de acuerdo ni en la hora.' },
  { id: 'grandes', titulo: 'Nueve kilómetros de nada', cuando: (P) => P.hechos.includes('cesion') && !P.hechos.includes('via') && P.pob >= 12000, ir: ['eco', 'grandes'], boton: 'Ver las grandes obras',
    texto: () => 'El cauce viejo ya es tuyo y está vacío. Esta mañana había en la puerta siete arquitectos con siete maquetas. Ninguna trae el precio puesto.', idea: 'En Economía, Grandes obras. Se pagan mes a mes, casi nunca cuestan lo que se dijo y se pueden inaugurar antes de acabarlas. Si te quedas sin dinero, el esqueleto se queda ahí, a la vista de todos.' },
  { id: 'aerolineas', titulo: 'Tres señores con maletín y un avión', cuando: (P) => P.hechos.includes('aeropuerto') && P.pob >= 6000, ir: ['eco', 'vuelos'], boton: 'Repartir las puertas',
    texto: () => 'La pista está hecha y ya vienen a pedirla. Una compañía promete elegancia, otra promete puntualidad y la tercera no promete nada, pero sale más barata.', idea: 'En Economía, Vuelos, eliges qué rutas salen y con qué compañía. Unas traen turistas; otras, negocios. Algunas piden dinero cada mes. Las puertas dependen de lo grande que sea el aeropuerto.' },
  { id: 'oficinas', titulo: 'Un edificio lleno de corbatas', cuando: (P) => P.anyo() >= 1972 && P.pob >= 6500, ir: ['zona6'], boton: 'Pintar oficinas',
    texto: () => 'Bancos, seguros y una empresa que hace informes sobre informes. Buscan suelo para oficinas y no quieren oler la conserva.', idea: 'En Zonas, Oficinas. Dan empleo a titulados y no hacen humo, pero llenan las calles a la misma hora. Desde 2010 parte de esa gente trabajará en casa y harán falta menos.' },
  { id: 'teletrabajo', titulo: 'La oficina, en la cocina', cuando: (P) => P.anyo() >= 2010 && P.cuenta.oficina > 60, ir: ['trafico'], boton: 'Ver cómo se mueve la gente',
    texto: () => 'Cada vez más gente trabaja desde casa. Los atascos bajan un poco, las cafeterías de barrio se llenan y en algunas oficinas solo queda la planta. La de plástico.', idea: 'Se necesitan menos oficinas nuevas. En Ciencia hay técnicas que aceleran el cambio.' },
  { id: 'expats', titulo: 'Un vecino que no trabaja aquí', cuando: (P) => P.expats.n > 90, ir: ['eco', 'expats'], boton: 'Decidir qué hacemos',
    texto: () => 'Llega gente de Hamburgo, Cork y Bolonia con un ordenador y un sueldo de fuera. Llenan las tiendas y pagan el piso sin preguntar. Ahí está lo bueno y lo malo.', idea: 'En Economía, De fuera, decides si los atraes, si los tratas como a todos o si proteges el alquiler del barrio.' },
  { id: 'bici', titulo: 'Una raya pintada en el suelo', cuando: (P) => P.anyo() >= 1981, ir: ['bici'], boton: 'Hacer un carril bici',
    texto: () => 'Un grupo de gente pide poder ir en bici sin jugarse la vida. En la historia real, Valencia tuvo un carril bici a comienzos de los 80, de los primeros de España.', idea: 'En Calles, Carril bici. Quita coches si une casas con trabajo y tiendas: una raya suelta no sirve.' },
  { id: 'metro', titulo: 'El trenet se hace metro', cuando: (P) => P.anyo() >= 1986, ir: ['transporte', 'metro'], boton: 'Hacer una línea',
    texto: () => 'En la historia real, el 8 de octubre de 1988 abrió el primer túnel del metro: cruzaba el centro de norte a sur y unía las viejas líneas del trenet. Fue la tercera ciudad de España con metro.', idea: 'El metro no conoce atascos y llega a más gente, pero cada kilómetro cuesta una fortuna.' },
  { id: 'tranvia', titulo: 'Vuelve el tranvía', cuando: (P) => P.anyo() >= 1992, ir: ['transporte', 'tranvia'], boton: 'Hacer una línea',
    texto: () => 'La Valencia real quitó sus tranvías en 1970 y fue la primera ciudad de España en recuperarlos: la línea 4 se estrenó el 21 de mayo de 1994.', idea: 'Cuesta mucho menos que el metro y lleva más gente que el autobús. Va por la calle: necesita calles o avenidas.' },
  { id: 'futuro', titulo: '¿Y ahora qué queremos ser?', cuando: (P) => P.anyo() >= 2027, ir: ['futuro'], boton: 'Ver los caminos',
    texto: () => 'Se acabó la historia que venía en los libros. Quedarse en España con más dinero, convertirla en federal o marcharse: en la Zona no se habla de otra cosa.', idea: 'Son tres caminos y solo puedes recorrer uno. Marcharse tiene un precio, y depende mucho de cómo lo hagas.' },
];
