// Técnica: adelantos que se estudian aquí. La Escuela de Ingenieros es real (decreto de 2 de abril de 1897, estudios desde 1899); lo que se consigue con cada adelanto son cifras del juego.
import { aviso, cuantas, hay, hecho, linea } from './partida.js';
import { anyo, caro, escala, redondo } from './economia.js';
/** desde: año. p: trabajo que lleva. ef: lo que deja para siempre. tras: qué hace falta antes. si: qué tiene que haber en la villa. */
export const ADELANTOS = {
  telefono: { n: 'Teléfono', x: 'Se oye al otro como si estuviera lejos. Es que lo está.', desde: 1885, p: 10, ef: { comercio: 0.03, clima: 1 } },
  cok: { n: 'Hornos de cok con recuperación', x: 'El humo que se iba al cielo ahora mueve una máquina.', desde: 1888, p: 12, ef: { hierro: 0.04, salud: 2 }, si: (P) => Object.values(P.hornos).some((h) => h.n), falta: 'Hace falta un alto horno.' },
  lavado: { n: 'Lavaderos de mineral pobre', x: 'La piedra que se tiraba ayer hoy vale. Se busca al que la tiró.', desde: 1892, p: 12, ef: { mina: 0.08 }, si: (P) => Object.values(P.minas).some((q) => q.n), falta: 'Hace falta una mina.' },
  siemens: { n: 'Acero al horno Siemens', x: 'Más caro de hacer y más difícil de romper.', desde: 1890, p: 16, ef: { hierro: 0.06 }, tras: 'cok' },
  gruas: { n: 'Grúas eléctricas', x: 'Levantan treinta sacos y no piden vino.', desde: 1897, p: 14, ef: { puerto: 0.05, tension: 1 } },
  saltos: { n: 'Luz traída de los saltos de agua', x: 'La montaña se cae hacia arriba y sale por un cable.', desde: 1901, p: 18, ef: { hierro: 0.05, salud: 2, animo: 1 }, tras: 'telefono' },
  hormigon: { n: 'Hormigón armado', x: 'Piedra con esqueleto. Los obispos preguntan si vale para techos.', desde: 1902, p: 12, ef: { obras: 0.05 } },
  filtro: { n: 'Filtros para el agua', x: 'El agua ha perdido color, sabor y vecinos.', desde: 1905, p: 12, ef: { salud: 6 } },
  chimeneas: { n: 'Chimeneas que se tragan el polvo', x: 'El polvo se recoge en sacos. Nadie sabe qué hacer con los sacos.', desde: 1911, p: 16, ef: { salud: 5, hierro: -0.01 }, tras: 'siemens' },
  diesel: { n: 'Motores diésel para los barcos', x: 'Más lejos con menos humo y con más olor.', desde: 1919, p: 18, ef: { puerto: 0.06 }, tras: 'gruas' },
  soldar: { n: 'Barcos soldados', x: 'Sin remaches. El que remachaba escucha el silencio y no se lo cree.', desde: 1925, p: 18, ef: { hierro: 0.05, puerto: 0.02 }, tras: 'saltos' },
  radio: { n: 'Radio de la villa', x: 'Se oye en Burgos. En Burgos han preguntado si se puede bajar.', desde: 1927, p: 10, ef: { animo: 3, influencia: 0.1 }, tras: 'telefono' },
  frio: { n: 'Laminado en frío', x: 'Chapa fina para neveras y coches. Los coches ya vendrán.', desde: 1933, p: 20, ef: { hierro: 0.07 }, tras: 'soldar' },
};
export const GASTO = [['Nada', 0, 0.35], ['Un taller y un cuaderno', 260, 1], ['Laboratorio', 720, 1.6], ['A lo grande', 1700, 2.15]];
export const abiertoT = (P) => anyo(P) > 1884.5 && hay(P, 'taller') && cuantas(P, 'taller') > 0;
export const costeTec = (P) => (P.tec ? GASTO[P.tec.g][1] * caro(P) * escala(P) ** 0.45 : 0);
export const escuelaIng = (P) => !!P.m.ingenieros;
/** Lo que se avanza al mes, y de dónde sale. */
export const manos = (P, s) => [['Talleres', Math.min(0.5, cuantas(P, 'taller') * 0.07)], ['Escuelas', s.cub('escuela') * 0.35], ['Hospital y universidad', cuantas(P, 'hospital') ? 0.08 : 0], ['Escuela de Ingenieros', escuelaIng(P) ? 0.6 : 0], ['Astillero y acería', linea(P, 'astillero') * 0.06 + linea(P, 'aceria') * 0.06]].filter(([, v]) => v > 0.005);
export const ritmoT = (P, s) => (0.2 + manos(P, s).reduce((t, [, v]) => t + v, 0)) * GASTO[P.tec?.g ?? 0][2];
export function impideT(P, k) { const d = ADELANTOS[k], T = P.tec; if (!d || !T) return 'Eso no se estudia aquí.'; if (T.h[k]) return 'Ya lo tenemos.'; if (anyo(P) < d.desde) return `Se empieza a oír hablar de ello en ${d.desde}.`; if (d.tras && !T.h[d.tras]) return `Primero: ${ADELANTOS[d.tras].n.toLowerCase()}.`; return d.si && !d.si(P) ? d.falta : ''; }
export function estudia(P, k) { const no = impideT(P, k); if (no) return no; const T = P.tec; T.va ??= {}; T.c = k; return ''; }
export function gastaT(P, i) { if (!GASTO[i]) return 'No hay tanto dinero en papel cuadriculado.'; P.tec.g = +i; return ''; }
export const costeEscuela = (P) => redondo(26000 * caro(P));
export function fundaEscuela(P) { if (escuelaIng(P)) return 'Ya está fundada.'; if (anyo(P) < 1897.25) return 'El decreto llega en abril de 1897.'; const v = costeEscuela(P); if (P.din < v) return 'No llega el dinero.'; P.din -= v; P.gastado = (P.gastado ?? 0) + v * 0.5; P.m.ingenieros = P.dia; hecho(P, 'Bilbao funda su Escuela de Ingenieros. El primer examen es encontrar la puerta', 4, null, 'basado', 'La de verdad se decretó el 2 de abril de 1897, pagada sobre todo por la Diputación y el Ayuntamiento, y empezó las clases en 1899.'); return ''; }
export function bonoTecnica(P, k) { if (!P.tec) return 0; let t = 0; for (const q in P.tec.h) t += ADELANTOS[q]?.ef[k] ?? 0; return t; }
export function mesTecnica(P, s) {
  if (!P.tec) { if (!abiertoT(P)) return; P.tec = { h: {}, va: {}, c: null, g: 1 }; aviso(P, 'En el taller hay un cuarto con un tablero y tres personas discutiendo. Es la oficina técnica: está en «Empresarios», en «Técnica».', 'otro'); return; }
  const T = P.tec, k = T.c; if (!k) return; T.va[k] = (T.va[k] ?? 0) + ritmoT(P, s); if (T.va[k] < ADELANTOS[k].p) return; T.h[k] = P.dia; T.c = null; delete T.va[k]; const d = ADELANTOS[k]; aviso(P, `Adelanto conseguido: ${d.n.toLowerCase()}. ${d.x}`, 'bien'); hecho(P, `La villa estrena: ${d.n.toLowerCase()}`, 3, null, 'inventado', d.x);
}
