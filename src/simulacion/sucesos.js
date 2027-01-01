// Sucesos. «tipo»: real (pasó, con su fecha), basado (inspirado en algo que pasaba) o inventado.
// Las personas de los sucesos inventados no existen: nunca se atribuye nada falso a personas reales, salvo el encargo
// de Franco que abre la partida, que es la broma de la que parte esta realidad alternativa y se avisa como tal.
import { servidos } from './lucha.js';
import { suerte } from './reparto.js';
import { caudal } from './agua.js';
import { SACOS } from './riadas.js';
const mes = (a, m) => a * 12 + m - 1;

export const FECHAS = [
  { mes: mes(1964, 9), id: 'comida1', de: 'familia', tipo: 'inventado', titulo: 'Comida familiar', texto: 'Tu cuñado levanta la copa: «¿No decías que esto lo arreglabas en cuatro días? Pues llevas ya un buen rato». Todos te miran.', op: [
    { t: '«Dadme tiempo y un poco de dinero»', e: { madrid: 4, influencia: 4 } }, { t: '«En cuatro días, no: en tres»', e: { influencia: 12, madrid: -5 } }] },
  { mes: mes(1966, 3), id: 'prensa', de: 'orden', tipo: 'real', titulo: 'Una nueva Ley de Prensa', texto: 'Marzo de 1966: España aprueba una ley que acaba con la censura previa, aunque con muchos límites. ¿Y en la Zona?', op: [
    { t: 'Aplicarla aquí', e: { ley: ['prensa', 1], vecinos: 6, influencia: 5 } }, { t: 'Aquí no se publica nada sin mi permiso', e: { ley: ['prensa', 0], vecinos: -6, madrid: 3 } }] },
  { mes: mes(1968, 6), id: 'ipsv', de: 'campo', tipo: 'real', titulo: 'Hacen falta ingenieros', texto: 'Junio de 1968: en la historia real nace el Instituto Politécnico Superior de Valencia. La Zona también necesita técnicos.', op: [{ t: 'Tomar nota', e: { influencia: 8 } }] },
  { mes: mes(1969, 8), id: 'matesa', de: 'hacienda', tipo: 'real', titulo: 'Estalla el caso Matesa', texto: 'Agosto de 1969: una empresa de telares cobró ayudas del Estado por máquinas que no vendía. Madrid revisa ahora todas las cuentas. También las tuyas.', op: [
    { t: 'Abrir los libros (200)', e: { dinero: -200, corrupcion: -18, madrid: 5 } }, { t: 'Perder unos cuantos papeles', e: { corrupcion: 9, influencia: -5 } }] },
  { mes: mes(1973, 10), id: 'petroleo', de: 'hacienda', tipo: 'real', titulo: 'El petróleo se dispara', texto: 'Octubre de 1973: el precio del petróleo se multiplica en unos meses. Todo sube y se vende menos.', op: [
    { t: 'Ayudar a las empresas (700)', e: { dinero: -700, empresa: 8, mod: ['Crisis del petróleo', 10, { coches: 0.85, ventas: 0.94, mundo_madera: 1.2 }] } }, { t: 'Apretarse el cinturón', e: { vecinos: -6, mod: ['Crisis del petróleo', 18, { coches: 0.82, ventas: 0.88, mundo_madera: 1.35 }] } }] },
  { mes: mes(1974, 6), id: 'saler', de: 'orden', tipo: 'real', titulo: 'El Saler per al poble', texto: 'Junio de 1974: miles de firmas piden parar las obras en la playa y el bosque de El Saler.', op: [
    { t: 'Escuchar a los vecinos', e: { vecinos: 8, empresa: -6, influencia: 5 } }, { t: 'Retirar los carteles', e: { empresa: 7, vecinos: -9, madrid: 3 } }] },
  { mes: mes(1975, 11), id: 'franco', de: 'orden', tipo: 'real', titulo: 'Muere Franco', con: (P) => {
    const L = P.leyes, libre = L.prensa + L.calle + L.sindicatos, amigos = P.exterior.europa >= 45;
    return { texto: `20 de noviembre de 1975. Quien te puso aquí ya no está. ${libre >= 3 ? 'En la Zona hace tiempo que se habla en voz alta, y la gente espera que des el paso.' : libre >= 1 ? 'Has aflojado un poco la cuerda estos años. ¿Y ahora?' : 'Aquí nadie se atreve a decir nada. Todavía.'} En España acabará habiendo elecciones: lo que decidas ahora cambia cómo llegas a ellas.`, op: [
      { t: 'Abrirte del todo: libertades ya', e: { ley: ['calle', 2], ley2: ['prensa', 2], influencia: 25, vecinos: 14, europa: 12, madrid: -8 }, no: libre >= 3 || (libre >= 2 && amigos) ? '' : 'No te creería nadie: hacen falta más libertades antes, o amigos en Europa' },
      { t: 'Reformar poco a poco', e: { ley: ['calle', 1], ley2: ['prensa', 1], influencia: 15, vecinos: 6 } },
      { t: 'Resistir: aquí no cambia nada', e: { vecinos: -14, empresa: 8, madrid: 8, europa: -12, influencia: 10, mod: ['Mano dura', 18, { protestas: 1.6, vecinosMeta: -6 }] }, no: P.madrid >= 55 && libre <= 2 ? '' : 'Te faltan amigos en Madrid o te sobran libertades' }] };
  } },
  { mes: mes(1976, 7), id: 'suarez', de: 'orden', tipo: 'real', titulo: 'Nuevo presidente en Madrid', texto: 'Julio de 1976: Adolfo Suárez llega al Gobierno y promete elecciones. Quedan once meses.', op: [{ t: 'Prepararse', e: { influencia: 15 } }] },
  { mes: mes(1976, 12), id: 'cauce', de: 'obras', tipo: 'real', titulo: '«El volem verd»', texto: 'Diciembre de 1976: en la historia real, un decreto cede el cauce viejo a la ciudad. En las paredes se lee «El llit del Túria és nostre i el volem verd».', op: [{ t: 'Seguir', e: { influencia: 12, vecinos: 3 } }] },
  { mes: mes(1977, 4), id: 'campana', de: 'orden', tipo: 'inventado', titulo: 'Empieza la campaña', texto: 'En junio se vota por primera vez en la Zona. Nadie te había preguntado nunca qué harías si perdieras.', op: [
    { t: 'Inaugurar cosas (1.200)', e: { dinero: -1200, vecinos: 7, comercio: 5, huerta: 4 } }, { t: 'Mítines barrio a barrio', e: { influencia: -30, vecinos: 5, comercio: 3, huerta: 3, empresa: 3 } }, { t: 'Prometer cualquier cosa', e: { corrupcion: 20, vecinos: 6, empresa: 6 } }] },
  { mes: mes(1977, 10), id: 'moncloa', de: 'hacienda', tipo: 'real', titulo: 'Los Pactos de la Moncloa', texto: 'Octubre de 1977: Gobierno, partidos y sindicatos pactan medidas contra la subida de precios. En la Zona te piden lo mismo.', op: [
    { t: 'Pactar con todos', e: { vecinos: 5, empresa: 4, influencia: -10, mod: ['Pactos', 18, { ventas: 1.05, calidad: 1 }] } }, { t: 'Aquí nos arreglamos solos', e: { vecinos: -6, influencia: 8 } }] },
  // España, Europa y el mundo
  { mes: mes(1968, 5), id: 'paris', de: 'orden', tipo: 'real', titulo: 'París, mayo del 68', texto: 'Los estudiantes levantan adoquines en París y millones de obreros van a la huelga. Aquí algunos jóvenes preguntan dónde se compran los adoquines.', op: [
    { t: 'Dejar que se reúnan', e: { vecinos: 5, europa: 5, madrid: -6 } }, { t: 'Cerrar las aulas una semana', e: { vecinos: -6, europa: -5, madrid: 5 } }] },
  { mes: mes(1970, 6), id: 'preferencial', de: 'hacienda', tipo: 'real', titulo: 'España firma con Europa', texto: 'Junio de 1970: España y la Comunidad Económica Europea firman un acuerdo para comerciar con menos aranceles. Tu naranja puede viajar más barata.', op: [
    { t: 'Abrir una oficina en Bruselas (300)', e: { dinero: -300, europa: 14, huerta: 5, mod: ['Oficina en Bruselas', 36, { mundo_naranja: 1.1 }] } }, { t: 'Que lo lleve Madrid', e: { madrid: 5, europa: 2 } }] },
  { mes: mes(1971, 8), id: 'nixon', de: 'hacienda', tipo: 'real', titulo: 'El dólar se suelta del oro', texto: 'Agosto de 1971: Estados Unidos deja de cambiar dólares por oro. Las monedas empiezan a bailar y nadie sabe cuánto valdrá la peseta.', op: [
    { t: 'Guardar dólares (400)', e: { dinero: -400, eeuu: 8, mod: ['Reserva de dólares', 30, { ayuda: 18 }] } }, { t: 'Fiarse de la peseta', e: { madrid: 4 } }] },
  { mes: mes(1974, 4), id: 'claveles', de: 'orden', tipo: 'real', titulo: 'Claveles en Lisboa', texto: '25 de abril de 1974: el ejército portugués derriba la dictadura casi sin disparar. Ahí al lado. En Madrid nadie sonríe.', op: [
    { t: 'Dejar que salga en los periódicos', e: { vecinos: 7, europa: 7, madrid: -9 } }, { t: 'Que no se hable de Portugal', e: { madrid: 5, vecinos: -7, europa: -6 } }] },
  { mes: mes(1977, 7), id: 'cee', de: 'hacienda', tipo: 'real', titulo: 'España llama a la puerta de Europa', texto: 'Julio de 1977: el Gobierno pide entrar en la Comunidad Económica Europea. Los agricultores franceses no quieren competir con tu naranja.', op: [
    { t: 'Apoyarlo con todo (250)', e: { dinero: -250, europa: 14, madrid: 6 } }, { t: 'Pedir un trato aparte para la Zona', e: { europa: -4, madrid: -8, catalunya: 5, euskadi: 5, influencia: 10 } }] },
  { mes: mes(1977, 11), id: 'generalitat', de: 'orden', tipo: 'real', titulo: 'Vuelve la Generalitat', texto: 'Otoño de 1977: el Gobierno ha restablecido la Generalitat de Cataluña de forma provisional. En Barcelona preguntan de qué lado está la Zona.', op: [
    { t: 'Del suyo: más autonomía para todos', e: { catalunya: 14, euskadi: 7, madrid: -8 } }, { t: 'Del Gobierno', e: { madrid: 9, catalunya: -10 } }, { t: 'Del nuestro', e: { influencia: 12, catalunya: -3, madrid: -3 } }] },
  { mes: mes(1978, 12), id: 'constitucion', de: 'orden', tipo: 'real', titulo: 'Se vota la Constitución', texto: '6 de diciembre de 1978: España aprueba su Constitución en referéndum. Una Zona creada a dedo por Franco no encaja en ella. Habrá que negociar.', op: [
    { t: 'Pedir el sí', e: { madrid: 10, europa: 7, vecinos: 4 } }, { t: 'Pedir el sí, pero sin renunciar a la Zona', e: { madrid: -4, influencia: 12, catalunya: 4, euskadi: 4 } }] },
  { mes: mes(1979, 2), id: 'autonomia', de: 'hacienda', tipo: 'inventado', titulo: 'La Zona, a examen', con: (P) => {
    const r = P.riqueza(), rica = r >= 55, bien = P.madrid >= 55;
    return { texto: `El nuevo Gobierno quiere decidir qué se hace contigo. ${rica ? 'Llegas con la caja llena: la Zona es rica y en Madrid lo saben.' : r >= 25 ? 'Llegas con cuentas normales: ni te temen ni te ignoran.' : 'Llegas con poco dinero. En Madrid miran el reloj.'}`, op: [
      { t: 'Concierto propio: cobrar aquí todos los impuestos', e: { autonomia: 'concierto', madrid: -16, catalunya: -4, euskadi: 10, vecinos: 9, empresa: 8, tension: 28 }, no: rica || (r >= 25 && bien) ? '' : 'Hace falta una Zona rica, o una normal que se lleve bien con Madrid' },
      { t: 'Un estatuto de autonomía', e: { autonomia: 'estatuto', madrid: 2, catalunya: 8, euskadi: 3, vecinos: 6, tension: 8 } },
      { t: 'Volver a depender de Madrid', e: { autonomia: 'provincia', madrid: 20, catalunya: -8, euskadi: -8, vecinos: -12, dinero: 2500, tension: -8 } }] };
  } },
  { mes: mes(1979, 10), id: 'estatutos', de: 'orden', tipo: 'real', titulo: 'Vascos y catalanes votan', con: (P) => ({
    texto: `Octubre de 1979: el País Vasco y Cataluña aprueban sus estatutos de autonomía. ${P.autonomia === 'concierto' ? 'En esta historia, además, señalan a la Zona: «Si ellos cobran sus impuestos, nosotros también».' : P.autonomia === 'provincia' ? 'En esta historia, además, te ponen de ejemplo de lo que no quieren ser.' : 'Y miran de reojo lo que ha conseguido la Zona.'}`, op: [
      { t: 'Apoyar que pidan más', e: { catalunya: 12, euskadi: 12, madrid: -12, tension: P.autonomia === 'concierto' ? 22 : 10 } }, { t: 'Ofrecerte de mediador', e: { influencia: -20, madrid: 7, catalunya: 5, euskadi: 5, tension: -12 } }, { t: 'Decir que lo tuyo es distinto', e: { catalunya: -12, euskadi: -10, madrid: 4 } }] }) },
  { mes: mes(1981, 2), id: '23f', de: 'orden', tipo: 'real', titulo: 'Tanques en la calle', con: (P) => ({
    texto: `23 de febrero de 1981: guardias civiles armados entran en el Congreso. En la historia real, los tanques salieron por las calles de Valencia. ${P.tension > 45 ? 'La tensión por las autonomías, que tú has ayudado a subir, es una de sus excusas.' : 'Aquí también se oyen motores.'}`, op: [
      { t: 'Salir por la radio a defender la democracia', e: { vecinos: 16, europa: 14, influencia: 15, empresa: 3 } }, { t: 'Esperar en casa a ver quién gana', e: { vecinos: -14, europa: -9, influencia: -20, madrid: 6 } }] }) },
];

// el lema de la falla sale de lo que pasa en la ciudad; si no pasa nada, de lo de siempre
const LEMAS = [
  [(P) => P.trafico.atasco > 0.25, 'El atasco', 'Un autobús de cartón de nueve metros. Dentro, un vecino que salió de casa siendo joven.'],
  [(P) => P.alquiler > 1.25, 'Se alquila armario', 'Una familia entera asomada a una caja de zapatos. El casero, encima, pide aval.'],
  [(P) => P.dinero > 40 * Object.values(P.entradas).reduce((a, b) => a + b, 0), 'El tesoro del alcalde', 'Un dragón con tu cara duerme sobre un montón de monedas. Debajo, una farola fundida.'],
  [(P) => P.dinero < 0, 'Fiado', 'La caja de la Zona, abierta y con una araña dentro. La araña lleva corbata.'],
  [(P) => P.paro > 11, 'La cola', 'Cuarenta muñecos esperan un trabajo. El último ha traído silla.'],
  [(P) => P.corrupcion > 35, 'El sobre', 'Un sobre con piernas entra por la puerta de atrás del Ayuntamiento. Todos miran al techo.'],
  [(P) => P.orden.crimen > 40, 'Manos arriba', 'Un ladrón le roba la cartera a otro ladrón. El guardia dirige el tráfico.'],
  [(P) => P.lineas.some((l) => l.tipo), 'Próxima parada', 'Un vagón lleno hasta el techo y una señora que pregunta si queda sitio.'],
  [(P) => P.cuenta.taller > 400, 'Humo de colores', 'Tres chimeneas fuman puros y una naranja tose.'],
  [(P) => P.leyes.cuidado === 2, 'La ciudad de los tiestos', 'Hay tantas macetas que al concejal de Jardines lo tienen que regar.'],
  [(P) => P.anyo() >= 1994, 'El teléfono', 'Una pareja cena a la luz de dos pantallas. El camarero también está llamando.'],
  [(P) => P.anyo() < 1978, 'El forastero', 'Un señor de Madrid busca Valencia en un mapa. Le da la vuelta y sigue buscando.'],
  [() => true, 'La paella del turista', 'Un cocinero muy serio le echa chorizo al arroz. Media plaza se ha llevado las manos a la cabeza.'],
  [() => true, 'La hucha', 'Tú, de ninot, muy gordo y muy parecido, dentro de una hucha.'],
  [() => true, 'Dominó', 'Manolo y tres más arreglan el mundo en un bar. La ficha que falta la tiene el Gobierno.'],
];
/** Años en que las fallas se tuercen. [cuándo puede, título, texto, opciones(c)]. c: lo que cuestan unas fallas buenas. */
const FIESTA = { ventas: 1.25, turismo: 80 }, percance = [
  [() => true, 'Llueve la noche de la cremà', 'Marzo. Llueve a cántaros y las fallas no prenden. Los bomberos han venido a apagarlas y se han quedado a ayudar a encenderlas.', (c) => [{ t: 'Aplazarla al día siguiente', e: { dinero: -c * 0.4, vecinos: 6, comercio: 5 } }, { t: 'Gasolina y fe', e: { vecinos: 4, comercio: 3, madrid: -2 } }]],
  [() => true, 'Se pierde una banda de música', 'Marzo. Una banda de otro pueblo se equivocó de calle el día 15 y sigue tocando. Los vecinos les bajan bocadillos. No saben volver y ya no quieren.', (c) => [{ t: 'Contratarlos todo el año', e: { dinero: -c * 0.3, vecinos: 8, comercio: 3 } }, { t: 'Acompañarlos a la estación, tocando', e: { vecinos: 5, comercio: 5 } }]],
  [() => true, 'Han robado el ninot indultado', 'Marzo. Falta el ninot que iba a salvarse. En su sitio hay un señor muy quieto. Lleva así desde el martes y nadie se atreve a preguntarle.', (c) => [{ t: 'Indultar al señor', e: { vecinos: 8, influencia: 3 } }, { t: 'Buscar al ladrón', e: { dinero: -c * 0.2, crimen: -4, comercio: 3 } }]],
  [(P) => P.trafico.atasco > 0.12, 'Una falla que no cabe en la plaza', 'Marzo. Un artista midió la plaza en palmos y la falla en metros. Para plantarla hay que cortar cuatro calles o serrar a una sirena.', (c) => [{ t: 'Cortar las calles', e: { comercio: 9, vecinos: 4, mod: ['Calles cortadas por fallas', 1, { coches: 1.3, ventas: 1.35, turismo: 130 }] } }, { t: 'Serrar la sirena', e: { vecinos: -4, comercio: 3 } }]],
  [(P) => P.vida.ahogo > 14, 'Fallas de cartón y poco más', 'Marzo. No hay dinero para monumentos. Una comisión ha plantado una silla vacía con un cartel: «Aquí iba la falla». Hay cola para verla.', (c) => [{ t: 'Pagar tú las que faltan', e: { dinero: -c, vecinos: 9, comercio: 7 } }, { t: 'Premiar a la silla', e: { dinero: -c * 0.1, vecinos: 7, influencia: -2 } }]],
  [(P) => P.orden.crimen < 30, 'Mascletà con eco', 'Marzo. La mascletà ha roto noventa y dos cristales, dos noviazgos y el récord. El pirotécnico pide perdón con las manos, porque de momento nadie oye.', (c) => [{ t: 'Pagar los cristales y repetirla', e: { dinero: -c * 0.5, vecinos: 8, comercio: 7 } }, { t: 'Medir el ruido', e: { vecinos: 2, huerta: -3 } }]],
  [(P) => P.anyo() >= 1986, 'Vienen a ver las fallas de media Europa', 'Marzo. No queda una cama libre. Hay turistas durmiendo en una falla. Se les ha avisado de lo que pasa el día 19.', (c) => [{ t: 'Abrir colegios y pabellones', e: { dinero: -c * 0.6, comercio: 11, europa: 4, mod: ['Fallas llenas', 2, { ventas: 1.4, turismo: 180, coches: 1.2 }] } }, { t: 'Que reserven otro año', e: { vecinos: 5, comercio: -2 } }]],
  [(P) => P.anyo() >= 1980 && P.corrupcion > 10, 'Tú, en una falla y con un sobre', 'Marzo. La falla del barrio te saca de tamaño natural, con un sobre en cada bolsillo y otro asomando. El parecido es tan bueno que te han saludado.', (c) => [{ t: 'Hacerte una foto con él', e: { vecinos: 8, corrupcion: -3, comercio: 4 } }, { t: 'Pedir que lo quemen primero', e: { vecinos: 3, comercio: 4 } }, { t: 'Que le quiten los sobres', e: { vecinos: -9, corrupcion: 3 } }]],
];
export const fallas = (P) => {
  const raro = suerte(P, `falla-${P.anyo()}`), lista = percance.filter(([si]) => si(P));
  if (P.cuna && raro > 0.5 && P.memoria.fallas) { const coste = Math.round(Math.max(300, P.pob * 0.03 * P.productividad())), [, titulo, texto, op] = lista[Math.floor((raro - 0.5) * 2 * lista.length)]; return { id: 'fallas', de: 'orden', tipo: 'inventado', titulo, texto, op: op(coste).map((o) => { const e = { ...o.e }; if (e.dinero) e.dinero = Math.round(e.dinero / 10) * 10; e.mod ??= ['Fallas', 1, FIESTA]; return { t: e.dinero ? `${o.t} (${(-e.dinero).toLocaleString('es', { useGrouping: 'always' })})` : o.t, e }; }) }; }
  const l = LEMAS.filter(([si]) => si(P)), [, lema, dibujo] = l[P.cuna ? Math.floor(suerte(P, `lema-${P.anyo()}`) * l.length) : (P.anyo() * 7 + Math.floor(P.luna() / 12) * 3) % l.length], c = Math.round(Math.max(300, P.pob * 0.03 * P.productividad()) / 10) * 10;
  return { id: 'fallas', de: 'orden', tipo: 'basado', titulo: `Fallas: «${lema}»`, texto: `Marzo. ${dibujo}${P.leyes.prensa ? '' : ' El censor la ha mirado dos veces y no ha entendido nada.'}`, op: [
    { t: 'Fallas por todo lo alto', e: { dinero: -c, comercio: 9, vecinos: 6, mod: ['Fallas grandes', 2, { ventas: 1.35, turismo: 120, coches: 1.15 }] } },
    { t: 'Reírte e indultar el ninot', e: { dinero: -Math.round(c * 0.027) * 10, comercio: 3, vecinos: 5, madrid: -3, mod: ['Fallas', 1, { ventas: 1.2, turismo: 50 }] } },
    { t: 'Prohibir el ninot', e: { comercio: -4, vecinos: -8, madrid: 4 } }] };
};

const miles = (n) => Math.round(n).toLocaleString('es', { useGrouping: 'always' });
/** La víspera: lo último que se puede hacer. */
export const crecidaDelTuria = (P) => { const Q = caudal(P.rio.n), c = SACOS(P); return { id: 'crecida', de: 'obras', tipo: 'inventado', titulo: 'El Turia viene crecido', fuerte: true,
  texto: `Tres días lloviendo en los Serranos. Aguas arriba han medido ${miles(Q)} metros cúbicos por segundo, y bajan hacia aquí. En la historia real, en octubre de 1957 fueron unos 3.700. ${P.rio.prot === null ? 'Nadie sabe hasta dónde llegará el agua.' : `El último estudio dice que se salvaría el ${P.rio.prot} % de la ciudad.`} Quedan horas.`, op: [
    { t: `Avisar a todos y poner sacos (${miles(c)})`, e: { dinero: -c, vecinos: 3, suelta: { aviso: 1, sacos: 1 } } },
    { t: 'Avisar a todos y vaciar los bajos', e: { empresa: -4, suelta: { aviso: 1 } } },
    { t: 'No asustar a nadie', e: { empresa: 2, suelta: {} } }] }; };

export const riada = (P) => { const r = P.rio.ultimo ?? { Q: 2600, casas: 0, negocios: 0, campos: 0, gente: 0, libre: 100, limpiar: 0 }, toca = r.casas + r.negocios, c = Math.max(150, Math.round(toca * 0.45) * 10);
  return { id: 'riada', de: 'obras', tipo: 'inventado', titulo: toca > 40 ? 'La ciudad, llena de barro' : toca ? 'El agua entró en algunas calles' : 'La ciudad aguanta', fuerte: toca > 0,
    texto: toca ? `Bajaron ${miles(r.Q)} m³ por segundo. El agua entró en ${miles(r.casas)} fincas y ${miles(r.negocios)} negocios, y ${miles(r.gente)} vecinos han tenido que salir de casa. ${P.memoria.crecida?.[0] === 2 && r.gente > 50 ? 'Nadie avisó. Hay familias que no van a volver, y eso no lo arregla una pala.' : 'El aviso dio tiempo a subir a los pisos altos.'} Se ha salvado el ${r.libre} % de la ciudad. La próxima traerá más.`
      : `Bajaron ${miles(r.Q)} m³ por segundo y ninguna casa se mojó. ${r.campos ? `El barro se queda en ${miles(r.campos)} campos.` : 'Los vecinos miraban el río desde el puente, en silencio.'} Hay empresas que preguntan por suelo: aquí no se les va a mojar la maquinaria. La próxima traerá más.`,
    op: toca ? [{ t: `Ayudar a todos (${miles(c)})`, e: { dinero: -c, vecinos: 8, huerta: 4, barro: 0.55 } }, { t: 'Pedir dinero a Madrid', e: { dinero: Math.round(c * 0.4), madrid: -10, vecinos: -2 } }, { t: 'Que cada uno limpie lo suyo', e: { vecinos: -14, huerta: -6, malestar: 8, barro: 1.4 } }]
      : [{ t: 'Dar las gracias a quien puso cada piedra', e: { vecinos: 10, empresa: 10, comercio: 6 } }, { t: 'Guardar el dinero: ya no hace falta más', e: { empresa: 5, vecinos: 2 } }] }; };

const calle = (P) => (P.leyes.calle === 0 ? 0.6 : P.leyes.calle === 2 ? 1.4 : 1) * P.mod('protestas', 1);
// cuando(P): si puede salir. peso: con qué frecuencia. de: qué ministro opina.
export const AZAR = [
  { id: 'casas', de: 'obras', tipo: 'basado', peso: 3, cuando: (P) => P.pob > 400 && P.demanda.vivienda > 55, titulo: 'Faltan casas', texto: 'Llegan familias de los pueblos y de otras provincias y no encuentran piso. Algunas viven varias en una misma casa.', op: [
    { t: 'Alquilar pisos para ellas (400)', e: { dinero: -400, vecinos: 10 } }, { t: 'Dar prisa a las obras', e: { empresa: 6, corrupcion: 5, mod: ['Obras con prisa', 10, { obras: 1.4, calidad: -2 }] } }, { t: 'No hacer nada', e: { vecinos: -10 } }] },
  { id: 'barrio', de: 'orden', tipo: 'basado', peso: (P) => 3 * calle(P), cuando: (P) => P.grupos.vecinos < 58 && servidos(P) < 0.78 && !P.lucha.promesas.some((p) => p.que === 'barrio'), titulo: 'Protesta en el barrio', texto: 'Los vecinos cortan la calle: quieren asfalto, luz y una escuela para sus hijos.', op: [
    { t: 'Asfaltar y poner luz (350)', e: { dinero: -350, vecinos: 11 } }, { t: 'Prometer escuela, médico y jardín: 12 meses para poner servicios cerca de más casas', e: { promesa: 'barrio', influencia: -4, vecinos: 6, madrid: -2 } }, { t: 'Mandar a la policía', e: { vecinos: -15, madrid: 7, influencia: -5 } }] },
  { id: 'sobre', de: 'hacienda', tipo: 'inventado', peso: 2.6, cuando: (P) => P.pob > 900, titulo: 'Un sobre encima de la mesa', texto: 'La constructora Hermanos Belloch, S. A. deja un sobre en tu despacho. Solo pide que nadie mire sus planos demasiado.', op: [
    { t: 'Aceptarlo (+900)', e: { dinero: 900, empresa: 8, corrupcion: 26, mod: ['Obras sin control', 14, { obras: 1.3, calidad: -3 }] } }, { t: 'Devolverlo sin decir nada', e: { empresa: -4 } }, { t: 'Denunciarlo', e: { empresa: -12, vecinos: 9, influencia: 8, corrupcion: -12 } }] },
  { id: 'colocar', de: 'hacienda', tipo: 'inventado', peso: 2, cuando: (P) => P.regimen() !== 'democracia', titulo: 'Tu tía ha llamado', texto: 'Quiere que coloques a su hijo. Que es muy listo. Que ha hecho la mili en oficinas. Que ya le ha dicho que sí.', op: [
    { t: 'Darle un despacho', e: { corrupcion: 8, influencia: 10, mod: ['Sueldo del hijo de tu tía', 24, { gasto: 8 }] } }, { t: 'Que se presente como todos', e: { influencia: -8, vecinos: 4 } }] },
  { id: 'comida', de: 'familia', tipo: 'inventado', peso: 1.6, cuando: (P) => P.regimen() === 'tecnocracia', titulo: 'Otra comida familiar', texto: 'Tu cuñado, el amigo del Pardo, pregunta por qué no hay una estatua de Franco a caballo en la plaza.', op: [
    { t: 'Ponerla (350)', e: { dinero: -350, madrid: 14, vecinos: -5 } }, { t: 'Decir que está encargada', e: { madrid: 2, influencia: -4 } }, { t: 'Pedir más dinero para escuelas', e: { madrid: -7, vecinos: 5, mod: ['Dinero para escuelas', 12, { ayuda: 45 }] } }] },
  { id: 'tabaco', de: 'orden', tipo: 'inventado', peso: 2.2, cuando: (P) => P.exporta > 60, titulo: 'Cajas sin papeles en el puerto', texto: 'Una banda conocida como «los del Tinglado» descarga tabaco de contrabando por la noche. En el Grau nadie ha visto nada.', op: [
    { t: 'Más vigilancia (300)', e: { dinero: -300, vecinos: 4, corrupcion: -10, mod: ['Puerto vigilado', 18, { puerto: 1.15, gasto: 10 }] } }, { t: 'Mirar a otro lado', e: { corrupcion: 14, comercio: 3 } }, { t: 'Cobrar su parte (+600)', e: { dinero: 600, corrupcion: 28 } }] },
  { id: 'escandalo', de: 'orden', tipo: 'inventado', peso: 9, cuando: (P) => P.corrupcion > [72, 48, 34][P.leyes.prensa], titulo: 'Sale todo en el periódico', texto: 'Un periodista publica quién ha cobrado y por qué. En los bares no se habla de otra cosa.', op: [
    { t: 'Dar la cara y devolverlo (1.100)', e: { dinero: -1100, vecinos: -8, corrupcion: -45 } }, { t: 'Echar la culpa a un ministro', e: { vecinos: -16, influencia: -20, corrupcion: -25 } }, { t: 'Cerrar el periódico', e: { ley: ['prensa', 0], corrupcion: 10, vecinos: -14, madrid: 3 } }] },
  { id: 'seca', de: 'obras', tipo: 'basado', peso: 1.5, cuando: (P) => P.anyo() >= 1967 && P.suministro.agua.da > 600, titulo: 'No llueve', texto: 'Meses sin una gota. El Turia baja como un hilo, y las tomas del río y de las acequias dan la mitad. Los pozos y el agua de mar no lo notan.', op: [
    { t: 'Turnos de riego y cisternas (500)', e: { dinero: -500, huerta: 6, vecinos: 3, mod: ['Sequía', 7, { aguaRio: 0.62, cosecha: 0.85 }] } }, { t: 'Primero las casas, luego el campo', e: { huerta: -13, vecinos: 5, mod: ['Sequía', 7, { aguaRio: 0.7, cosecha: 0.65 }] } }, { t: 'Ya lloverá', e: { vecinos: -6, huerta: -6, mod: ['Sequía', 9, { aguaRio: 0.52, cosecha: 0.75 }] } }] },
  { id: 'helada', de: 'campo', tipo: 'basado', peso: 2, invierno: true, cuando: (P) => P.cuenta.huerta > 60, titulo: 'Helada en los naranjos', texto: 'Tres noches bajo cero. Se pierde media cosecha y el precio de la naranja se dispara.', op: [
    { t: 'Ayudar a los llauradors (300)', e: { dinero: -300, huerta: 12, mod: ['Helada', 4, { cosecha: 0.7, mundo_naranja: 1.3 }] } }, { t: 'Es cosa del campo', e: { huerta: -11, mod: ['Helada', 7, { cosecha: 0.6, mundo_naranja: 1.3 }] } }] },
  { id: 'expropiar', de: 'campo', tipo: 'basado', peso: 1.6, cuando: (P) => P.hechos.includes('politecnico') || P.hechos.includes('plansur'), titulo: 'Tierras a cambio de poco', texto: 'Varias familias de la huerta dicen que les han pagado una miseria por sus campos.', op: [
    { t: 'Pagar un precio justo (600)', e: { dinero: -600, huerta: 15 } }, { t: 'La ley es la ley', e: { huerta: -14, madrid: 5 } }] },
  { id: 'cogida', de: 'campo', tipo: 'inventado', peso: 2, cuando: (P) => P.mod('bous', 0) > 0 && [6, 7, 8].includes(P.luna() % 12), titulo: 'Un toro se salta las barreras', texto: 'Tres heridos en los bous al carrer. Unos piden prohibirlos. Otros, barreras más altas y seguir.', op: [
    { t: 'Barreras nuevas y médicos (200)', e: { dinero: -200, vecinos: 5, huerta: 4 } }, { t: 'Suspender lo que queda de verano', e: { huerta: -9, comercio: -4, vecinos: 2, europa: 3 } }, { t: '«Es que se ponen delante»', e: { vecinos: -7, huerta: 3 } }] },
  { id: 'humo', de: 'campo', tipo: 'basado', peso: 2.2, cuando: (P) => P.cuenta.taller > 110 && P.leyes.industria === 0, titulo: 'Humo en las ventanas', texto: 'La ropa tendida sale negra y un obrero se ha quedado sin dos dedos. En las fábricas no hay ninguna norma.', op: [
    { t: 'Poner normas básicas', e: { ley: ['industria', 1], vecinos: 7, empresa: -5 } }, { t: 'El progreso es así', e: { empresa: 4, vecinos: -11 } }] },
  { id: 'huelga', de: 'campo', tipo: 'basado', peso: (P) => 2 * calle(P), cuando: (P) => P.cuenta.taller > 130, titulo: 'Huelga en los talleres', texto: 'Los obreros paran las máquinas. Piden mejor sueldo. Con las leyes de Madrid, se arriesgan a que los detengan.', op: [
    { t: 'Mediar entre las dos partes', e: { influencia: -15, vecinos: 8, empresa: -2, madrid: -4 } }, { t: 'Detener a los cabecillas', e: { empresa: 9, vecinos: -14, madrid: 6, mod: ['Talleres parados', 2, { fabrica: 0.6 }] } }, { t: 'No meterse', e: { mod: ['Huelga', 4, { fabrica: 0.5 }] } }] },
  { id: 'atasco', de: 'obras', tipo: 'inventado', peso: 3, cuando: (P) => P.trafico.atasco > 0.18, titulo: 'La ciudad no se mueve', texto: 'Los tenderos se quejan: los camiones no llegan y los clientes tampoco. Mira el mapa del tráfico.', op: [
    { t: 'Guardias en los cruces (180)', e: { dinero: -180, comercio: 5, mod: ['Guardias de tráfico', 12, { coches: 0.88, gasto: 10 }] } }, { t: 'Ya se les pasará', e: { comercio: -8 } }] },
  { id: 'turistas', de: 'hacienda', tipo: 'basado', peso: 1.8, cuando: (P) => P.anyo() >= 1965, titulo: 'Turistas camino de la playa', texto: 'Cada verano pasan más autobuses de turistas. Algunos hoteleros quieren que paren aquí.', op: [
    { t: 'Hacer carteles por Europa (250)', e: { dinero: -250, comercio: 6, mod: ['Campaña de turismo', 18, { turismo: 45, ventas: 1.05 }] } }, { t: 'Que sigan hasta Benidorm', e: { vecinos: 3, comercio: -4 } }] },
  { id: 'madera', de: 'campo', tipo: 'inventado', peso: 1.6, cuando: (P) => P.cuenta.taller > 80, titulo: 'La madera se pone por las nubes', texto: 'Un barco no llega y los almacenes se vacían. Los talleres piden ayuda.', op: [
    { t: 'Comprar una carga (350)', e: { dinero: -350, empresa: 9 } }, { t: 'Que suban sus precios', e: { empresa: -6, mod: ['Madera cara', 7, { mundo_madera: 1.6 }] } }] },
  { id: 'ministro', de: 'orden', tipo: 'inventado', peso: 1.8, cuando: (P) => P.madrid < 75, titulo: 'Visita de Madrid', texto: 'Un alto cargo viene a ver las obras. Quiere foto, comida y pocas quejas.', op: [
    { t: 'Paella y alfombra roja (150)', e: { dinero: -150, madrid: 11 } }, { t: 'Enseñarle los barrios sin asfaltar', e: { madrid: -5, vecinos: 8, influencia: 5, mod: ['Ayuda para los barrios', 10, { ayuda: 60 }] } }] },
  { id: 'chabolas', de: 'obras', tipo: 'basado', peso: 8, cuando: (P) => P.chabolas[0] + P.chabolas[1] > 40, titulo: 'Casas de lata junto a la sedera', texto: 'Hay trabajo pero no hay pisos. Las familias se han levantado su propia casa en una noche, con chapas y ladrillos sueltos.', op: [
    { t: 'Llevarles agua y luz (250)', e: { dinero: -250, vecinos: 8, mod: ['Agua en las chabolas', 24, { calidad: 1 }] } }, { t: 'Realojarlas en pensiones (600)', e: { dinero: -600, vecinos: 11, chabolas: 0.3 } }, { t: 'Derribarlas al amanecer', e: { vecinos: -15, madrid: 6, chabolas: 0.2 } }] },
  { id: 'droga', de: 'orden', tipo: 'basado', peso: 2.4, cuando: (P) => P.anyo() >= 1979, titulo: 'Jeringuillas en el parque', texto: 'La heroína entra en los barrios con más paro. Las madres se organizan y piden ayuda.', op: [
    { t: 'Abrir un centro de ayuda (700)', e: { dinero: -700, vecinos: 12, mod: ['Centro de ayuda', 30, { calidad: 2, gasto: 25 }] } }, { t: 'Más policía (300)', e: { dinero: -300, comercio: 5, vecinos: -3 } }, { t: 'Negar el problema', e: { vecinos: -13 } }] },
];
