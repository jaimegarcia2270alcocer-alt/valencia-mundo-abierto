// El concejo: a quién se pone en cada cargo, qué mejora y qué se le pega a los dedos. Toda esta gente es inventada.
import { aviso, azar, cuantas, hay, hecho, mejoradas } from './partida.js';
import { anyo, caro, escala, redondo } from './economia.js';
import { cifra } from './vecinos.js';
const lim = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
/** k: lo que toca. por: cuánto por cada punto de oficio. */
export const CARGOS = {
  hacienda: { n: 'Hacienda', icono: 'dinero', k: 'hacienda', por: 0.035, da: (v) => `Consumos e industria dan un ${v} % más.`, x: 100 },
  obras: { n: 'Obras y Ensanche', icono: 'calle', k: 'obras', por: 0.028, da: (v) => `Construir cuesta un ${v} % menos.`, x: 100 },
  sanidad: { n: 'Sanidad y escuelas', icono: 'servicio', k: 'salud', por: 2.6, da: (v) => `Salud +${v}.`, x: 1 },
  puerto: { n: 'Puerto y comercio', icono: 'barco', k: 'puerto', por: 0.026, da: (v) => `El puerto rinde un ${v} % más.`, x: 100, si: (P) => hay(P, 'mundo') },
  trabajo: { n: 'Orden y trabajo', icono: 'pico', k: 'tension', por: -2.6, da: (v) => `Tensión −${v}.`, x: -1, si: (P) => anyo(P) > 1886 },
  madrid: { n: 'Asuntos de Madrid', icono: 'influencia', k: 'influencia', por: 0.13, da: (v) => `Influencia +${v} al mes.`, x: 1, si: (P) => hay(P, 'madrid') },
};
/** Manías: v es el oficio que suman o quitan; mano, lo fácil que se le pega el dinero; otro, un efecto de regalo. */
export const RASGOS = {
  honrado: { n: 'Honrado', na: 'Honrada', x: 'Devuelve hasta los lápices.', v: 0, mano: 0 }, sobrino: { n: 'Sobrino de alguien', na: 'Sobrina de alguien', x: 'Cobra poco y sabe menos.', v: -1, mano: 0.4, paga: 0.5 }, listo: { n: 'Demasiado listo', na: 'Demasiado lista', x: 'Lo arregla todo, y algo le sobra.', v: 1, mano: 1 },
  pesado: { n: 'Pesado', na: 'Pesada', x: 'Reuniones de tres horas. Funcionan, por cansancio.', v: 1, mano: 0.1, otro: ['animo', -1.5] }, coro: { n: 'Canta en un coro', x: 'Cae bien a todo el mundo menos al otro coro.', v: 0, mano: 0.2, otro: ['animo', 2] }, ingles: { n: 'Estudió en Inglaterra', x: 'Lo dice cada mañana.', v: 0, mano: 0.2, otro: ['clima', 2.5], paga: 1.3 },
  taberna: { n: 'Despacha en la taberna', x: 'El sello huele a vino. La gente firma antes.', v: 0, mano: 0.5, otro: ['tension', -1.5] }, meticuloso: { n: 'Meticuloso', na: 'Meticulosa', x: 'Cuenta los adoquines. Falta uno.', v: 1, mano: 0, paga: 1.35 }, misa: { n: 'De misa diaria', x: 'Reza por el presupuesto, que buena falta le hace.', v: 0, mano: 0.1, otro: ['animo', 1] },
};
/** Cada nombre tiene su foto: c0, c1… hasta 1915 y d0, d1… después, con ropa de su época. */
const NOMBRES = ['Bonifacio Gorostiza', 'Tomasa Echave', 'Leandro Iturbe', 'Hilario Solozábal', 'Primitivo Careaga', 'Nicanor Bilbatúa', 'Rufino Aldecoa', 'Marcelina Orbe', 'Esteban Gaztelu', 'Ciríaco Lejarza', 'Anastasio Berriatúa', 'Prudencia Uría', 'Melitón Azcárate', 'Benito Larrazabal', 'Dionisio Ormaza', 'Ildefonso Badiola', 'Gervasio Olabe', 'Severiano Elguea', 'Victorina Lasuén', 'Jacinto Urquidi', 'Pantaleón Arrese', 'Lucio Zabaleta', 'Aniceto Goiri', 'Higinia Barroeta'];
/** Edad que aparenta cada foto, a ojo. La primera fila es la de c0, c1… y la segunda la de d0, d1… */
export const EDADES = [[45, 50, 35, 38, 35, 30, 45, 28, 50, 58, 40, 55, 48, 50, 30, 45, 33, 60, 35, 28, 30, 42, 45, 32], [28, 42, 58, 32, 26, 42, 26, 48, 55, 38, 62, 38, 25, 48, 50, 35, 48, 27, 28, 24, 36, 25, 36, 32]];
/** Oficio de él, de ella (vacío si en la época no podía ejercerlo) y la edad mínima para que la cara cuadre. */
export const OFICIOS = [['notario sin prisa', '', 38], ['boticario', 'viuda de boticario, que lleva la botica', 28], ['capitán retirado', '', 50], ['maestro de obras', '', 35], ['tratante de bacalao', 'tratante de bacalao', 26], ['abogado de pleitos largos', '', 28], ['médico de guardia', '', 28], ['consignatario', 'consignataria', 30], ['profesor de náutica', 'maestra de escuela', 28], ['relojero', 'relojera', 24], ['impresor', 'impresora', 24], ['tenedor de libros', 'tenedora de libros', 24]];
const ELLAS = [1, 7, 11, 18, 23];
export const abiertoC = (P) => cuantas(P, 'ayuntamiento') > 0;
export const cargos = (P) => Object.keys(CARGOS).filter((k) => !CARGOS[k].si || CARGOS[k].si(P));
/** Un candidato sale de la semilla: el mismo en la misma partida. id = cargo:tanda:número. */
export function gente(P, id) {
  const [c, t, n] = id.split(':'), s = P.semilla * 71 + Object.keys(CARGOS).indexOf(c) * 977 + t * 131 + n * 17, z = (i) => cifra(s, i), i = (Math.floor(cifra(P.semilla * 7, 3) * 24) + Object.keys(CARGOS).indexOf(c) * 9 + t * 3 + +n) % 24, nombre = NOMBRES[i], R = Object.keys(RASGOS), rasgo = R[Math.floor(z(2) * R.length)], d = RASGOS[rasgo], oficio = lim(1 + Math.floor(z(3) * 3) + d.v, 0, 4);
  const ella = ELLAS.includes(i), edad = EDADES[t < 8 ? 0 : 1][i], O = OFICIOS.filter((o) => o[ella ? 1 : 0] && edad >= o[2]);
  return { id, c, nombre, ella, edad, quien: O[Math.floor(z(4) * O.length)][ella ? 1 : 0], mania: (ella && RASGOS[rasgo].na) || RASGOS[rasgo].n, busto: `${t < 8 ? 'c' : 'd'}${i}`, rasgo, oficio, paga: 26 + oficio * 24 * (d.paga ?? 1) };
}
export const sueldo = (P, id) => Math.round(gente(P, id).paga * caro(P) * escala(P) ** 0.5);
/** Cuántos cargos se pueden cubrir a la vez: crece con la casa consistorial y con los años. */
export const topeC = (P) => Math.min(cargos(P).length, 2 + (mejoradas(P, 'ayuntamiento') ? 2 : 0) + (anyo(P) > 1888 ? 1 : 0) + (anyo(P) > 1900 ? 1 : 0));
const tanda = (P) => Math.floor((anyo(P) - 1876) / 5);
export const opciones = (P, c) => [0, 1, 2].map((n) => `${c}:${tanda(P)}:${n}`).filter((id) => !(P.fuera ?? []).includes(id));
export const nominas = (P) => Object.values(P.concejo ?? {}).reduce((t, q) => t + sueldo(P, q.id), 0);
export function impideNombrar(P, id) { const c = id.split(':')[0]; if (!abiertoC(P)) return 'Hacen falta casas consistoriales.'; if (P.concejo?.[c]?.id === id) return 'Ya está en el cargo.'; if (!P.concejo?.[c] && Object.keys(P.concejo ?? {}).length >= topeC(P)) return 'No hay más despachos. Amplíe las casas consistoriales o cese a alguien.'; return ''; }
export function nombrar(P, id) { const no = impideNombrar(P, id); if (no) return no; const c = id.split(':')[0], q = gente(P, id); (P.concejo ??= {})[c] = { id, desde: P.dia }; hecho(P, `${q.nombre}, ${CARGOS[c].n}: toma posesión y pide otra silla`, 1); return ''; }
export function cesar(P, c, mal = 0) { const q = P.concejo?.[c]; if (!q) return 'Ese cargo está vacío.'; const g = gente(P, q.id); (P.fuera ??= []).push(q.id); delete P.concejo[c]; P.animo = lim(P.animo + (mal ? 1 : -1)); hecho(P, `Cesa ${g.nombre} en ${CARGOS[c].n}${mal ? ', con las manos en la caja' : '. Le regalan un reloj parado'}`, 1); return ''; }
/** Lo que suma el concejo a un efecto. Lo lee economia.js. */
export function bonoConcejo(P, k) { let t = 0; for (const [c, q] of Object.entries(P.concejo ?? {})) { const g = gente(P, q.id), o = RASGOS[g.rasgo].otro; if (CARGOS[c].k === k) t += CARGOS[c].por * g.oficio; if (o?.[0] === k) t += o[1]; } return t; }

/** El concejal al que se le pega el dinero. */
export const SISA = { id: 'sisa', tipo: 'inventado', si: () => false, peso: 5, de: 'Don Prudencio, en voz baja', titulo: (P) => `Las cuentas de ${CARGOS[P.decision.c].n}`, porque: 'En «Concejo» cada uno enseña su manía. Esta venía escrita.',
  texto: (P) => { const g = gente(P, P.decision.g); return `Faltan ${P.decision.que} y ${g.nombre} estrena abrigo. Puede ser casualidad. El abrigo lleva puesta la factura.`; }, op: (P) => { const { c, v } = P.decision, m = redondo(v); return [
    { t: 'Cesar y que lo devuelva', fijo: 1, ef: { din: m * 0.6, animo: 4, hace: (Q) => cesar(Q, c, 1) }, d: 'Ha devuelto parte. El abrigo dice que era de su padre.' }, { t: 'Que lo devuelva y se quede', n: 'Trabaja bien. Ese es el problema.', fijo: 1, ef: { din: m, animo: -4 }, d: 'Ha pedido perdón con mucho detalle. Demasiado.' },
    { t: 'No hemos visto nada', ef: { animo: -7, sospecha: 5, clima: -2 }, d: 'En la taberna lo han visto todos, y con el abrigo.' }]; } };
const FALTAN = ['treinta faroles', 'dos carros de adoquines', 'los sacos de cal del hospital', 'una barca municipal', 'cien pupitres', 'el dinero de las fiestas'];
export function mesConcejo(P) {
  for (const [c, q] of Object.entries(P.concejo ?? {})) { if (P.dia - q.desde > 4300) { const g = gente(P, q.id); cesar(P, c); aviso(P, `${g.nombre} se retira. Deja el cargo de ${CARGOS[c].n} y una planta sin regar.`); } }
  if (P.decision || P.dia - P.ultimo < 45 || P.dia - (P.m.sisa ?? -900) < 700) return; const l = Object.entries(P.concejo ?? {}).filter(([, q]) => P.dia - q.desde > 300 && azar(P) < RASGOS[gente(P, q.id).rasgo].mano * 0.035); if (!l.length) return; const [c, q] = l[0]; P.m.sisa = P.dia; P.decision = { id: 'sisa', c, g: q.id, v: 1500 * escala(P) * (0.7 + azar(P)), que: FALTAN[Math.floor(azar(P) * FALTAN.length)] };
}
