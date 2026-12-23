// Grandes obras en el cauce viejo: caras, lentas, con sobrecostes y con muchas cintas que cortar. No dibuja nada.
import { suerte } from './reparto.js';

const lim = (v, a, b) => Math.max(a, Math.min(b, v));
/** Con quién se hace. sobre: cuánto se encarece en cada sorpresa; prisa: velocidad; roto: probabilidad de sorpresa mala al abrir. */
export const CONTRATAS = {
  concurso: { nombre: 'Concurso con sobres cerrados', precio: 1.12, sobre: 0.6, prisa: 0.85, texto: 'Gana quien mejor lo hace. Tarda más, sale más cara al empezar y tiene menos sorpresas.', e: { corrupcion: -2, influencia: 2 } },
  barata: { nombre: 'La oferta más barata', precio: 0.72, sobre: 1.5, prisa: 0.95, texto: 'Un presupuesto escrito a lápiz. Lo de «más barata» solo vale el primer día.', e: {} },
  conocida: { nombre: 'La de siempre', precio: 1, sobre: 1.15, prisa: 1.25, texto: 'No hace falta concurso: ya se sabe quién gana. Va deprisa y deja sobres.', e: { corrupcion: 8, empresa: 6, influencia: 6 } },
};
/** coste en miles de pesetas; mes: mantenerla; partes: [pieza, metros a lo largo del cauce, metros a un lado, largo, ancho]. */
export const GRANDES = {
  palau: { nombre: 'Palau de la Música', desde: 1970, pob: 12000, coste: 9000, mes: 70, meses: 18, m: { turismo: 24, sociedad: 1.06, valor: 0.015 }, partes: [['palau', 8480, -36, 130, 92]], fases: ['los cimientos', 'la sala grande', 'el cristal'],
    texto: 'Un auditorio con una cúpula de cristal entre naranjos. Hay 200 bandas de música en la comarca esperando turno.', real: 'El Palau de la Música real, de José María García de Paredes, abrió en el cauce el 25 de abril de 1987.' },
  paella: { nombre: 'La paella más grande del mundo', inventada: true, desde: 1974, pob: 18000, coste: 14000, mes: 90, meses: 14, m: { turismo: 46 }, partes: [['paella', 6330, -4, 160, 150]], fases: ['las patas', 'el sofrito', 'el arroz'],
    texto: 'Cubierta de una plaza, 120 metros de diámetro, con sus asas. Lleva pollo, conejo y judía. El proyecto con guisantes se quemó por accidente, tres veces.', real: 'Inventada. De momento.' },
  gulliver: { nombre: 'El Gulliver', desde: 1978, pob: 15000, coste: 3200, mes: 18, meses: 8, m: { calidad: 1, turismo: 6 }, partes: [['gulliver', 8900, -46, 92, 66]], fases: ['el esqueleto', 'los toboganes'],
    texto: 'Un gigante tumbado con la ropa llena de toboganes. Es la única obra de la Zona donde nadie se queja de lo que costó.', real: 'El Gulliver real abrió el 29 de diciembre de 1990. Es de Rafael Rivera, Manolo Martín y Sento Llobell.' },
  estadi: { nombre: 'El estadio nuevo', desde: 1982, pob: 26000, coste: 34000, mes: 160, meses: 30, m: { turismo: 40, ventas: 1.015 }, partes: [['estadi', 5470, -32, 190, 150]], fases: ['las gradas de abajo', 'las gradas de arriba', 'la cubierta'],
    texto: 'Para la Unió Esportiva Patraix, que lleva dos ascensos en cuarenta años. El plan es pagarlo vendiendo el campo viejo. El plan tiene un agujero y es justo ese.', real: 'Las obras del Nou Mestalla empezaron en agosto de 2007, pararon en 2009 por falta de dinero y se retomaron el 10 de enero de 2025.' },
  artes: { nombre: 'La Ciutat de les Arts', desde: 1986, pob: 32000, coste: 90000, mes: 520, meses: 60, m: { turismo: 190, valor: 0.04, ciencia: 1.05 }, partes: [['opera', 9765, 0, 150, 96], ['ojo', 10064, -6, 104, 88], ['museu', 10206, -30, 170, 104], ['oceano', 10378, -26, 150, 96]], fases: ['el ojo', 'el esqueleto del museo', 'el acuario', 'la ópera'],
    texto: 'Un ojo, una ballena, un casco y un acuario, todo blanco y todo a la vez. El arquitecto ha pedido que nadie pregunte por las goteras hasta el turno de preguntas.', real: 'El Hemisfèric real abrió en 1998 y la ópera, en 2005. The New York Times contó en 2013 que, de unos 300 millones de euros previstos, acabó costando cerca del triple.' },
  bioparc: { nombre: 'La sabana', desde: 1990, pob: 30000, coste: 24000, mes: 260, meses: 22, m: { turismo: 58, calidad: 1 }, partes: [['bioparc', 3480, 0, 220, 128]], fases: ['las rocas falsas', 'el lago', 'los animales'],
    texto: 'Jirafas en el cauce, sin rejas a la vista. Los vecinos preguntan si las rejas están o si es que se les ha olvidado.', real: 'El Bioparc real está en la cabecera del cauce, junto a Mislata.' },
};
export const nuevasGrandes = () => ({ obras: {}, gasto: 0, m: {}, ultima: 0 });
const activa = (P) => Object.values(P.grandes.obras).find((o) => o.hecho < 1 && !o.quieta);
export const enObras = (P) => Object.keys(P.grandes.obras).find((k) => P.grandes.obras[k].hecho < 1 && !P.grandes.obras[k].quieta) ?? null;
/** Lo que costará al final, tal y como va. */
export const presupuesto = (P, k) => { const o = P.grandes.obras[k]; return GRANDES[k].coste * CONTRATAS[o.contrata].precio * o.extra; };

/** Dónde queda cada parte: centro, giro y tamaño en el mapa. */
export function sitioDe(mapa, k) {
  return GRANDES[k].partes.map(([pieza, s, lado, a, b]) => {
    let d = s; const e = mapa.eje;
    for (let i = 1; i < e.length; i++) { const [x, y] = e[i - 1], dx = e[i][0] - x, dy = e[i][1] - y, L = Math.hypot(dx, dy); if (d <= L || i === e.length - 1) return { pieza, x: x + (dx * d - dy * lado) / L, y: y + (dy * d + dx * lado) / L, r: Math.atan2(dy, dx), a, b }; d -= L; }
  });
}
const celdas = function* (red, q) { const c = Math.cos(q.r), s = Math.sin(q.r); for (let u = -q.a / 2; u <= q.a / 2; u += 3) for (let v = -q.b / 2; v <= q.b / 2; v += 3) { const k = red.celda(q.x + u * c - v * s, q.y + u * s + v * c); if (k >= 0) yield k; } };
/** Nadie puede pasar un puente por encima de la obra: su sitio queda guardado como el de un monumento. */
export function reservar(red, k) { for (const q of sitioDe(red.mapa, k)) for (const c of celdas(red, q)) { if (red.base[c] === 5) red.base[c] = 4; if (red.suelo[c] === 5) red.suelo[c] = 4; } }
const libre = (red, k) => { for (const q of sitioDe(red.mapa, k)) for (const c of celdas(red, q)) if (red.suelo[c] === 2 || red.suelo[c] === 7) return false; return true; };

export function pegaGrande(P, k) {
  const G = GRANDES[k], o = P.grandes.obras[k];
  if (o) return o.hecho >= 1 ? 'Hecha' : 'Ya está empezada';
  if (P.hechos.includes('via')) return 'Por el cauce pasa una autopista'; if (!P.hechos.includes('cesion')) return 'El cauce aún no es tuyo';
  if (P.anyo() < G.desde) return `Se podrá proponer en ${G.desde}`; if (P.pob < G.pob) return `Pide ${G.pob.toLocaleString('es-ES')} vecinos`;
  if (enObras(P)) return 'Ya hay otra gran obra en marcha'; if (!libre(P.red, k)) return 'Hay un puente en medio';
  if (P.dinero < G.coste * 0.15) return `Para empezar hace falta el 15 %: ${Math.round(G.coste * 0.15).toLocaleString('es-ES')} mil pts`; return '';
}
export function empezarGrande(P, k, contrata = 'concurso') {
  const mal = pegaGrande(P, k); if (mal) return mal; const C = CONTRATAS[contrata]; if (!C) return 'Elige quién la hace';
  P.grandes.obras[k] = { contrata, hecho: 0, fase: 0, quieta: false, extra: 1, mal: 0, pagado: 0, cintas: 0, corte: -99, desde: P.luna(), parada: 0 }; P.efecto(C.e); reservar(P.red, k); return '';
}
export function pararGrande(P, k) { const o = P.grandes.obras[k]; if (!o || o.hecho >= 1) return 'No hay obra que parar'; if (o.quieta && enObras(P)) return 'Ya hay otra gran obra en marcha'; o.quieta = !o.quieta; if (!o.quieta) o.parada = 0; else P.efecto({ vecinos: -3 }); return ''; }
/** Cortar la cinta. Se puede antes de acabar, y más de una vez. Cada vez hace menos gracia. */
export function pegaCinta(P, k) { const o = P.grandes.obras[k]; return !o ? 'No hay nada que inaugurar' : o.hecho < 0.55 ? 'Todavía es un agujero' : P.luna() - o.corte < 8 ? 'La cinta aún está en el suelo' : P.dinero < 150 ? 'Hacen falta 150.000 pts para canapés' : ''; }
export function cortarCinta(P, k) { const mal = pegaCinta(P, k); if (mal) return mal; const o = P.grandes.obras[k]; o.cintas++; o.corte = P.luna(); P.dinero -= 150; P.efecto(o.hecho >= 1 && !o.buena ? { vecinos: 8, influencia: 6 } : [{ vecinos: 6, influencia: 5 }, { vecinos: 2, influencia: 3 }, { vecinos: -2, influencia: 1 }][Math.min(2, o.cintas - 1)]); if (o.hecho >= 1) o.buena = true; return ''; }

/** Fin de mes: la obra avanza, se paga y, al acabar cada fase, algo pasa. */
export function cerrarGrandes(P) {
  const T = P.grandes; T.gasto = 0; T.m = {}; T.obra = null;
  for (const [k, o] of Object.entries(T.obras)) {
    const G = GRANDES[k], C = CONTRATAS[o.contrata];
    if (o.hecho >= 1) { T.gasto += G.mes * (1 + 0.12 * o.mal); for (const [c, v] of Object.entries(G.m)) { const q = 1 - 0.12 * o.mal, n = Number.isInteger(v) || v < 0.5 ? v * q : 1 + (v - 1) * q; T.m[c] = v >= 1 && v < 1.5 && !Number.isInteger(v) ? (T.m[c] ?? 1) * n : (T.m[c] ?? 0) + n; } continue; }
    if (!o.quieta && P.dinero < 0) { o.quieta = true; P.nota = `Sin dinero, se para la obra: ${G.nombre}.`; }
    if (o.quieta) { o.parada++; T.m.calidad = (T.m.calidad ?? 0) - 0.5; if (o.parada % 6 === 0) P.grupos.vecinos = lim(P.grupos.vecinos - 1.5, 0, 100); continue; }
    if (T.pide) continue; // nadie clava un clavo hasta que decidas
    o.extra *= 1 + 0.012 * C.sobre; const paso = C.prisa / G.meses, paga = presupuesto(P, k) * paso, antes = o.hecho, n = G.fases.length; o.hecho = Math.min(1, o.hecho + paso); if (o.hecho > 0.999) o.hecho = 1; T.gasto += paga; o.pagado += paga; T.obra = k;
    const f = Math.floor(o.hecho * n + 0.001); if (f > Math.floor(antes * n + 0.001)) { o.fase = f; if (o.hecho < 1) T.pide = k; else { T.ultima = P.luna(); P.puntos.sociedad += 12; P.nota = `Terminada: ${G.nombre}. Ha costado ${Math.round((o.pagado / G.coste) * 100)} % de lo que se dijo.`; } }
  }
}
/** Lo que responde el jugador: extra sube el presupuesto; mal cuenta los defectos que quedan para siempre. */
export function aGrande(P, e) { const T = P.grandes, k = T.pide ?? enObras(P) ?? Object.keys(T.obras).at(-1), o = T.obras[k]; if (!o) return; if (e.extra) o.extra *= 1 + e.extra * CONTRATAS[o.contrata].sobre; if (e.mal) o.mal = lim(o.mal + e.mal, 0, 5); if (e.para) o.quieta = true; if (T.pide) T.pide = null; }

const G = (P) => GRANDES[P.grandes?.pide], pide = (P, ...k) => !!P.grandes?.pide && (!k.length || k.includes(P.grandes.pide)), x = (P) => P.grandes.obras[P.grandes.pide];
const pc = (P, v) => Math.round(v * 100 * CONTRATAS[x(P)?.contrata ?? 'concurso'].sobre), hecha = (P) => Object.keys(P.grandes?.obras ?? {}).filter((k) => P.grandes.obras[k].hecho >= 1), quieta = (P) => Object.keys(P.grandes?.obras ?? {}).find((k) => P.grandes.obras[k].parada > 9);
const pregunta = (id, de, tipo, titulo, texto, op, cual = [], peso = 40) => ({ id, de, tipo, titulo, peso: (P) => peso * (0.3 + suerte(P, `${id}${Object.keys(P.grandes.obras).length}`)) * (id in P.vistos ? 0.08 : 1), cuando: (P) => pide(P, ...cual), con: (P) => ({ texto: texto(P), op: op(P) }) });
export const AZAR_GRANDES = [
  pregunta('g_sueno', 'obras', 'inventado', 'El arquitecto ha soñado algo', (P) => `Ya están ${G(P)?.fases[x(P).fase - 1]}. El arquitecto llega con ojeras y una servilleta dibujada. «Lo de antes estaba bien», dice, «pero esto lo han visto mis ojos». Lo de antes ya está hecho.`, (P) => [
    { t: `Hacerlo como en la servilleta (+${pc(P, 0.28)} %)`, e: { grande: { extra: 0.28 }, comercio: 5, europa: 3 } }, { t: 'Dejarlo como estaba', e: { grande: { mal: 0 }, influencia: -4 } }, { t: 'Enmarcar la servilleta y seguir', e: { grande: { extra: 0.05 }, vecinos: 2 } }]),
  pregunta('g_vasija', 'campo', 'basado', 'Ha salido una vasija', (P) => `Cavando para ${G(P)?.nombre.replace(/^(El|La) /, (a) => a.toLowerCase())} aparece un muro viejo. Un arqueólogo se ha puesto delante de la excavadora con un pincel. Va ganando el del pincel.`, (P) => [
    { t: `Excavar bien (+${pc(P, 0.15)} %)`, e: { grande: { extra: 0.15 }, ciencia: 3, vecinos: 4, europa: 4 } }, { t: 'Taparlo con cuidado y una placa', e: { grande: { extra: 0.03 }, vecinos: -2 } }, { t: '¿Qué vasija?', e: { grande: { mal: 0 }, vecinos: -7, corrupcion: 5 } }]),
  pregunta('g_butacas', 'obras', 'basado', 'Desde aquí no se ve', () => 'Un operario se ha sentado en la fila 14 a comerse el bocadillo y ha descubierto una columna. Hay más de cien butacas desde las que se ve perfectamente la columna.', (P) => [
    { t: `Rehacer la grada (+${pc(P, 0.22)} %)`, e: { grande: { extra: 0.22 }, vecinos: 3 } }, { t: 'Venderlas como «solo escucha»', e: { grande: { mal: 1 }, dinero: 200, comercio: 2 } }, { t: 'Reservarlas para la oposición', e: { grande: { mal: 1 }, vecinos: 4, influencia: -3 } }], ['palau', 'artes', 'estadi']),
  pregunta('g_medida', 'obras', 'inventado', 'Un plano en pies y otro en metros', () => 'Las dos mitades se encuentran por fin, a cuatro metros una de la otra. Cada cuadrilla ha felicitado a la suya.', (P) => [
    { t: `Tirar una mitad y repetirla (+${pc(P, 0.3)} %)`, e: { grande: { extra: 0.3 } } }, { t: `Unirlas con una rampa (+${pc(P, 0.08)} %)`, e: { grande: { extra: 0.08, mal: 1 }, comercio: 2 } }, { t: 'Decir que era así', e: { grande: { mal: 2 }, influencia: 6 } }]),
  pregunta('g_primo', 'hacienda', 'inventado', 'El hormigón lo trae un cuñado', (P) => `La factura trae hormigón para dos ${G(P)?.nombre.split(' ')[0] === 'La' ? 'obras' : 'edificios'}. Solo hay uno. El cuñado dice que el otro va por dentro.`, (P) => [
    { t: 'Auditarlo todo', e: { grande: { extra: -0.06 }, corrupcion: -7, empresa: -6 } }, { t: `Pagar sin mirar (+${pc(P, 0.2)} %)`, e: { grande: { extra: 0.2 }, corrupcion: 6, influencia: 9, empresa: 5 } }, { t: 'Pedir que nos enseñe el de dentro', e: { grande: { extra: 0.05 }, vecinos: 3, empresa: -2 } }]),
  pregunta('g_casco', 'orden', 'inventado', 'El ministro quiere ponerse un casco', () => 'Viene de Madrid con cuatro fotógrafos y zapatos nuevos. Pide una paleta, un poco de cemento y un obrero que parezca contento.', (P) => [
    { t: 'Parar un día y buscar al obrero', e: { grande: { extra: 0.02 }, madrid: 8, vecinos: -2 } }, { t: `Que inaugure un tramo de valla (+${pc(P, 0.05)} %)`, e: { grande: { extra: 0.05 }, madrid: 5, influencia: 5 } }, { t: 'Darle la paleta y el turno entero', e: { grande: { extra: -0.02 }, madrid: -8, vecinos: 9 } }]),
  pregunta('g_grua', 'obras', 'inventado', 'La grúa se queda', () => 'Han levantado las paredes con la grúa dentro. Sacarla obliga a quitar el techo. El encargado propone llamarla «pieza central».', (P) => [
    { t: `Quitar el techo (+${pc(P, 0.18)} %)`, e: { grande: { extra: 0.18 } } }, { t: 'Pieza central', e: { grande: { mal: 1 }, comercio: 4, europa: 2 } }]),
  pregunta('g_guisante', 'campo', 'inventado', 'Alguien ha puesto un guisante', () => 'Mide cuatro metros y está pintado de verde. Ha amanecido encima de la paella. Hay cadena humana, dos ambulancias y un señor de Alicante que no entiende el problema.', (P) => [
    { t: 'Quitarlo de noche y con honores', e: { grande: { extra: 0.04 }, vecinos: 9 } }, { t: 'Dejarlo: es una provocación artística', e: { grande: { mal: 1 }, vecinos: -9, comercio: 7, europa: 5 } }, { t: `Tapar con un garrofó más grande (+${pc(P, 0.1)} %)`, e: { grande: { extra: 0.1 }, vecinos: 5, huerta: 6 } }], ['paella'], 90),
  pregunta('g_jirafa', 'campo', 'inventado', 'Ha llegado la jirafa', () => 'Ha llegado antes que la valla. De momento vive en el patio de un colegio, y las notas de matemáticas han subido.', (P) => [
    { t: `Acabar la valla a doble turno (+${pc(P, 0.12)} %)`, e: { grande: { extra: 0.12 } } }, { t: 'Que se quede hasta junio', e: { grande: { extra: 0.02 }, sociedad: 8, vecinos: 5, europa: -4 } }], ['bioparc'], 90),
  pregunta('g_campo', 'hacienda', 'basado', 'Nadie compra el campo viejo', () => 'La obra se iba a pagar vendiendo el estadio viejo. Ha venido un comprador, ha mirado el precio y ha preguntado si incluía al equipo.', (P) => [
    { t: 'Parar hasta que alguien pique', e: { grande: { para: true }, vecinos: -4 } }, { t: `Que pague el Ayuntamiento (+${pc(P, 0.35)} %)`, e: { grande: { extra: 0.35 }, vecinos: 5 } }, { t: 'Recalificarlo para pisos', e: { grande: { extra: 0.05 }, corrupcion: 9, empresa: 8, vecinos: -5 } }], ['estadi'], 90),
  { id: 'g_quieta', de: 'obras', tipo: 'basado', peso: (P) => ('g_quieta' in P.vistos ? 1.5 : 12), cuando: (P) => !!quieta(P), titulo: 'El esqueleto sale en las guías', con: (P) => ({ texto: `${GRANDES[quieta(P)]?.nombre} lleva ${P.grandes.obras[quieta(P)]?.parada} meses sin un obrero. Han anidado cigüeñas, hay un grupo de rock que ensaya dentro y un guía cobra por contarlo.`, op: [
    { t: 'Ponerle una taquilla', e: { dinero: 180, comercio: 3, vecinos: -2 } }, { t: 'Taparlo con una lona pintada (400)', e: { dinero: -400, vecinos: 4, corrupcion: 2 } }, { t: 'Prometer que se acaba este año', e: { vecinos: 5, influencia: -8 } }] }) },
  { id: 'g_azulejos', de: 'obras', tipo: 'basado', peso: 9, cuando: (P) => hecha(P).includes('artes') && !('g_azulejos' in P.vistos), titulo: 'Se cae la piel', texto: 'Un día de viento, la ópera ha empezado a soltar azulejos. En la historia real pasó en diciembre de 2013 y hubo que quitarlos todos. El arquitecto ha dicho que el viento no estaba en el proyecto.', op: [
    { t: 'Quitarlos y arreglarlo (2.600)', e: { dinero: -2600, vecinos: 3 } }, { t: 'Denunciar al arquitecto', e: { dinero: 900, influencia: -6, europa: -5, vecinos: 6 } }, { t: 'Vender los azulejos como recuerdo', e: { dinero: 350, comercio: 4, vecinos: -5 } }] },
  { id: 'g_gotera', de: 'obras', tipo: 'inventado', peso: (P) => 1 + hecha(P).reduce((s, k) => s + P.grandes.obras[k].mal, 0), cuando: (P) => hecha(P).some((k) => P.grandes.obras[k].mal > 0), titulo: 'Una gotera con vistas', con: (P) => { const k = hecha(P).find((q) => P.grandes.obras[q].mal > 0); return { texto: `En «${GRANDES[k]?.nombre}» llueve dentro un poco después que fuera. El conserje ha puesto un cubo. Tres visitantes le han hecho fotos creyendo que era una instalación.`, op: [
    { t: 'Arreglarla de verdad (900)', e: { dinero: -900, grandeBien: k } }, { t: 'Poner un cubo de diseño (120)', e: { dinero: -120, comercio: 3 } }, { t: 'Repartir paraguas con el escudo', e: { dinero: -60, vecinos: 2, europa: -2 } }] }; } },
];
