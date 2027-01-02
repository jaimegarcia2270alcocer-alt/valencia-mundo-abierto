// Comercio exterior: comarcas que producen, mercados que compran, medios que llevan la carga y aranceles.
// Importes en miles de pesetas y cantidades en toneladas al mes. Los mercados son reales; precios, cupos y costes son del juego.
import { rinde } from './sitios.js';
import { faseAeropuerto } from './vias.js';
import { abierto as conPuerto, aforo, gastoPuerto, nave, topeLineas } from './puerto.js';

const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
export const CLASE = { hortaliza: 'campo', naranja: 'campo', chufa: 'campo', arroz: 'campo', conserva: 'campo', seda: 'fabrica', mueble: 'fabrica', azulejo: 'fabrica', maquina: 'fabrica', madera: 'materia', hilo: 'materia', acero: 'materia' };
export const CLASES_ARANCEL = { campo: ['Comida', 'Protege a la huerta, pero encarece la compra de todos.'], fabrica: ['Productos de fábrica', 'Protege a tus talleres. Ropa y muebles suben.'], materia: ['Madera, hilo y acero', 'Da dinero fácil y castiga a tus propias fábricas.'] };
/** Lo que se estropea cada día de viaje. */
const MERMA = { hortaliza: 0.06, naranja: 0.012 };

export const MEDIOS = {
  camion: { nombre: 'Camión', texto: 'Rápido y sale de cualquier calle. Caro si va lejos, y llena las carreteras.' },
  tren: { nombre: 'Tren', texto: 'Mucha carga por poco dinero. Necesita vía.' },
  barco: { nombre: 'Barco', texto: 'Lo más barato para ir lejos, y lo más lento. La verdura no aguanta.' },
  avion: { nombre: 'Avión', texto: 'Carísimo y en un día. Solo para lo que vale mucho y pesa poco.' },
};
// medios: [días de viaje, coste por tonelada]. cabe: lo que compran al mes de cada producto antes de que baje el precio.
export const MERCADOS = {
  espana: { nombre: 'Resto de España', cabe: 2600, arancel: { campo: 0, fabrica: 0 }, precio: { hortaliza: 0.68, naranja: 0.93, conserva: 0.98, otro: 1 }, medios: { camion: [1, 0.32], tren: [1, 0.14] } },
  francia: { nombre: 'Francia', con: 'europa', cabe: 1500, arancel: { campo: 0.18, fabrica: 0.12 }, precio: { hortaliza: 0.95, naranja: 1.3, mueble: 1.12, seda: 1.2, otro: 1.08 }, medios: { camion: [2, 0.75], tren: [2, 0.4], barco: [3, 0.42], avion: [1, 4] } },
  alemania: { nombre: 'Alemania', con: 'europa', cabe: 1900, arancel: { campo: 0.18, fabrica: 0.12 }, precio: { hortaliza: 1.05, naranja: 1.42, mueble: 1.16, conserva: 1.2, otro: 1.12 }, medios: { camion: [4, 1.25], tren: [3, 0.65], barco: [8, 0.55], avion: [1, 5] } },
  reino: { nombre: 'Reino Unido', con: 'europa', cabe: 1000, arancel: { campo: 0.12, fabrica: 0.14 }, precio: { hortaliza: 1.1, naranja: 1.36, conserva: 1.25, azulejo: 1.25, otro: 1.1 }, medios: { barco: [7, 0.5], avion: [1, 5] } },
  eeuu: { nombre: 'Estados Unidos', con: 'eeuu', cabe: 1600, arancel: { campo: 0.2, fabrica: 0.18 }, precio: { naranja: 1.05, seda: 1.55, mueble: 1.38, azulejo: 1.5, otro: 1.2 }, medios: { barco: [14, 0.95], avion: [1, 9] } },
  medit: { nombre: 'Italia y norte de África', cabe: 900, arancel: { campo: 0.1, fabrica: 0.1 }, precio: { hortaliza: 0.6, arroz: 1.15, maquina: 1.3, azulejo: 1.3, otro: 1.05 }, medios: { barco: [3, 0.34] } },
};
export const LINEA = { max: 4, carga: 320, mes: 42, dinero: 250 }; // una línea de barco: toneladas por viaje, coste al mes y lo que cuesta abrirla
export const TRATADO = [{ dinero: 300, puntos: 18, relacion: 45 }, { dinero: 900, puntos: 34, relacion: 62 }]; // rebaja del arancel: mitad y total
export const ARANCEL_MAX = 30;

// Las comarcas quedan alrededor de la ciudad. Reales en nombre y cultivo; lo que dan en el juego es inventado.
export const COMARCAS = {
  horta: { nombre: "L'Horta Nord", donde: 'al norte', da: { hortaliza: 1, chufa: 0.22 }, sitio: 'n', texto: 'Acequias, lechugas, cebollas y chufa. La mejor tierra para verdura.' },
  ribera: { nombre: 'La Ribera', donde: 'al sur', da: { arroz: 0.85, naranja: 0.35 }, sitio: 's', texto: 'Marjal y arrozales junto a la Albufera y el Xúquer.' },
  turia: { nombre: 'Camp de Túria', donde: 'al oeste', da: { naranja: 1.1 }, sitio: 'o', texto: 'Naranjos por todas partes.' },
  serrans: { nombre: 'Els Serrans', donde: 'al noroeste, monte adentro', da: { madera: 1.6 }, sitio: 'no', texto: 'Pinares. Si pones serrerías, tus talleres dejan de traer madera.' },
};
export const NIVEL_COMARCA = { nombres: ['Sin nada', 'Caminos', 'Acequias', 'Almacenes', 'Cooperativa', 'Agroindustria'], carga: [0, 70, 180, 400, 620, 860], dinero: [0, 500, 1100, 2400, 5000, 9500], puntos: [0, 8, 14, 22, 32, 45] };

export const nuevoComercio = () => ({ aranceles: { campo: 0, fabrica: 0, materia: 0 }, casa: [], lineas: {}, tratados: {}, comarcas: { horta: 0, ribera: 0, turia: 0, serrans: 0 }, playa: 0 });

/** De 0,7 a 1,6: lo buena que es la tierra de un sitio para cada cultivo. El norte es de verdura, el sur de arroz y el oeste de naranja. */
export function tierra(b, x, y) {
  const paso = (v, a, z) => limitar((v - a) / (z - a), 0, 1);
  if (b === 'hortaliza') return 1 + 0.6 * paso(y, 900, 2300) - 0.2 * paso(-y, 900, 1900);
  if (b === 'chufa') return 1 + 0.6 * paso(y, 1500, 2700);
  if (b === 'naranja') return 1 + 0.6 * paso(-x, 2100, 3400) - 0.15 * paso(x, 1500, 3000);
  if (b === 'arroz') return 1 + 0.6 * paso(-y, 1000, 2100);
  return 1;
}

export const arancelDe = (P, m, b) => {
  const M = MERCADOS[m], c = CLASE[b] === 'campo' ? 'campo' : 'fabrica'; let v = M.arancel[c] * (1 - 0.5 * (P.comercio.tratados[m] ?? 0));
  if (v) { const a = P.comercio.aranceles; v += ((a.campo + a.fabrica) / 200) * 0.45; } // si tú cobras en la aduana, los demás también
  if (M.con === 'europa' && P.mes() >= 1970 * 12 + 9) v *= 0.55; // acuerdo preferencial de 1970 (real)
  if (P.futuro.ue !== 'dentro' && P.mes() >= 1986 * 12) return (m === 'espana' ? (P.futuro.estado === 'rota' ? 0.18 : 0.04) : M.con === 'europa' ? (P.futuro.estado === 'rota' ? 0.16 : 0.08) : v); // fuera de la Unión
  if (M.con === 'europa' && P.mes() >= 1986 * 12) v = 0; // entrada en la Comunidad Europea (real); la rebaja fue gradual
  return v;
};
export const hayTren = (P, m) => (m === 'espana' ? P.hechos.includes('trensur') || P.hechos.includes('trencosta') : P.hechos.includes('trencosta'));

/** Toneladas que puede mover cada medio en un mes. En barco, cada mercado tiene la suya. */
export function capacidad(P, medio, m) {
  if (medio === 'camion') return (1100 + P.pob * 0.13) * (1 + 0.45 * P.comercio.playa) * (1 - 0.45 * P.trafico.atasco) * P.mod('carga', 1) * (P.accesos && !P.accesos.salidas.some((s) => s.llega) ? 0.08 : 1); // sin camino a ninguna salida, casi nada sale
  if (medio === 'tren') return hayTren(P, m) ? 2600 * P.mod('vagones', 1) * rinde(P, 'trengrau') : 0;
  if (medio === 'avion') return [0, 18, 60, 120, 200][faseAeropuerto(P)] * rinde(P, 'aeropuerto');
  return ((conPuerto(P) ? (P.comercio.lineas[m] ?? 0) * LINEA.carga * nave(P) : 0) + 45) * P.mod('puerto', 1) ** 0.5; // sin línea fija solo cargan los barcos de paso
}

const precioEn = (m, b) => MERCADOS[m].precio[b] ?? MERCADOS[m].precio.otro;

/** Lo que cuesta traer una tonelada por el camino más barato. */
export function traer(P, uso) {
  const lleno = uso.camion / Math.max(1, capacidad(P, 'camion'));
  const camion = 0.32 * (lleno > 1 ? 1 + 1.5 * (lleno - 1) : 1);
  return hayTren(P, 'espana') ? 0.14 + 0.35 * Math.max(0, uso.tren / capacidad(P, 'tren', 'espana') - 1) : camion;
}

/** Reparte lo que sobra de cada producto entre mercados y medios: cada tanda va adonde más dinero deja. */
export function vender(P, sobra, fuera, uso) {
  const ventas = [], crece = 1 + 0.05 * (P.anyo() - 1964), cupo = {}, barco = {}, C = {};
  for (const k of ['camion', 'avion']) C[k] = capacidad(P, k); C.mar = conPuerto(P) ? aforo(P).total : 230; // por muchas líneas que haya, no pasa más de lo que cabe por el puerto
  for (const m in MERCADOS) { barco[m] = 0; C[`tren${m}`] = capacidad(P, 'tren', m); C[`barco${m}`] = capacidad(P, 'barco', m); }
  const muelle = P.hechos.includes('trengrau') ? -0.12 : 0, sale = {};
  for (const b in sobra) {
    let queda = sobra[b]; sale[b] = { t: 0, dinero: 0 }; if (queda < 0.05 || P.comercio.casa.includes(b)) continue;
    const TANDAS = 12, trozo = queda / TANDAS, junto = {};
    for (let i = 0; i < TANDAS; i++) {
      let mejor = null;
      for (const [m, M] of Object.entries(MERCADOS)) {
        const lleno = (cupo[m + b] ?? 0) / ((M.cabe * crece) / P.base[b]), agrado = M.con ? 1 + 0.24 * (P.exterior[M.con] / 50 - 1) : 1;
        const paga = fuera[b] * precioEn(m, b) * agrado * (1 - 0.38 * Math.min(2, lleno)) * (1 - arancelDe(P, m, b));
        for (const [k, [dias, coste]] of Object.entries(M.medios)) {
          const cabe = k === 'camion' || k === 'avion' ? C[k] - uso[k] : k === 'tren' ? C[`tren${m}`] - uso.tren : Math.min(C[`barco${m}`] - barco[m], C.mar - uso.barco - (uso.entraMar ?? 0));
          if (k !== 'camion' && cabe < trozo) continue;
          const neto = paga * (1 - Math.min(0.9, (MERMA[b] ?? 0) * dias)) - (coste + (k === 'barco' ? muelle : 0)) * (k === 'camion' && cabe < 0 ? 1 + 1.5 * (-cabe / Math.max(1, C.camion)) : 1);
          if (!mejor || neto > mejor.neto) mejor = { neto, m, k };
        }
      }
      if (!mejor || mejor.neto <= 0) break;
      const { m, k, neto } = mejor; cupo[m + b] = (cupo[m + b] ?? 0) + trozo; uso[k] += trozo; if (k === 'barco') barco[m] += trozo;
      const j = (junto[`${m}|${k}`] ??= { b, m, k, t: 0, dinero: 0 }); j.t += trozo; j.dinero += trozo * neto; sale[b].t += trozo; sale[b].dinero += trozo * neto; queda -= trozo;
    }
    ventas.push(...Object.values(junto));
  }
  P.ventas = ventas; P.uso = { ...uso, barcos: barco };
  return sale;
}

/** Lo que mandan las comarcas este mes. */
export function comarcas(P) {
  const r = {};
  for (const [k, n] of Object.entries(P.comercio.comarcas)) for (const [b, v] of Object.entries(COMARCAS[k].da)) r[b] = (r[b] ?? 0) + NIVEL_COMARCA.carga[n] * v * (b === 'madera' ? 1 : P.mod('cosecha', 1));
  return r;
}

/** Parte de la comida que gasta la ciudad y que sale de su tierra. */
export function despensa(P) {
  let pide = 0, propia = 0;
  for (const [b, c] of Object.entries(P.comercioExterior)) if (CLASE[b] === 'campo') { pide += c.pide * P.base[b]; propia += Math.min(c.hace, c.pide) * P.base[b]; }
  return pide ? propia / pide : 1;
}

// ---- lo que decide el jugador. Cada función devuelve por qué no se puede, o una cadena vacía ----
export const PLAYA = { dinero: [900, 2200, 5000], nombre: 'Playa de camiones' };
export function pegaComarca(P, k) {
  const n = P.comercio.comarcas[k] + 1;
  return n > 5 ? 'Ya da todo lo que puede' : P.dinero < NIVEL_COMARCA.dinero[n] ? 'Te falta dinero' : P.puntos.desarrollo < NIVEL_COMARCA.puntos[n] ? `Te faltan puntos de desarrollo: ${Math.ceil(NIVEL_COMARCA.puntos[n] - P.puntos.desarrollo)}` : '';
}
export function invertir(P, k) { const mal = pegaComarca(P, k); if (mal) return mal; const n = ++P.comercio.comarcas[k]; P.dinero -= NIVEL_COMARCA.dinero[n]; P.gastar('desarrollo', NIVEL_COMARCA.puntos[n]); P.efecto({ huerta: 3 }); return ''; }
export function pegaLinea(P, m) { const n = Object.values(P.comercio.lineas).reduce((a, b) => a + b, 0); return !conPuerto(P) ? 'Antes hay que abrir la puerta del puerto' : n >= topeLineas(P) ? 'No quedan muelles libres: agranda el puerto' : (P.comercio.lineas[m] ?? 0) >= LINEA.max ? 'No caben más barcos en el muelle' : P.dinero < LINEA.dinero ? 'Te falta dinero' : ''; }
export function linea(P, m, d) {
  const n = P.comercio.lineas[m] ?? 0;
  if (d > 0) { const mal = pegaLinea(P, m); if (mal) return mal; P.dinero -= LINEA.dinero; } else if (!n) return 'No hay ninguna línea';
  P.comercio.lineas[m] = n + d; return '';
}
export function pegaTratado(P, m) {
  const n = P.comercio.tratados[m] ?? 0, T = TRATADO[n], con = MERCADOS[m].con;
  if (!MERCADOS[m].arancel.campo) return 'Sin aduana: es el mismo país';
  if (!T) return 'Ya no hay aranceles';
  if (con && P.exterior[con] < T.relacion) return `Hace falta una relación de ${T.relacion}. Ahora es ${Math.round(P.exterior[con])}`;
  return P.dinero < T.dinero ? 'Te falta dinero' : P.puntos.politica < T.puntos ? `Te faltan puntos de política: ${Math.ceil(T.puntos - P.puntos.politica)}` : '';
}
export function tratado(P, m) {
  const mal = pegaTratado(P, m); if (mal) return mal;
  const n = P.comercio.tratados[m] ?? 0; P.dinero -= TRATADO[n].dinero; P.gastar('politica', TRATADO[n].puntos); P.comercio.tratados[m] = n + 1;
  P.efecto({ empresa: 3, ...(P.regimen() === 'tecnocracia' ? { madrid: -4 } : {}) });
  P.diario.unshift({ mes: P.mes(), titulo: `Acuerdo comercial: ${MERCADOS[m].nombre}`, tipo: 'proyecto' }); return '';
}
export function reservar(P, b) { const C = P.comercio; if (C.casa.includes(b)) C.casa = C.casa.filter((x) => x !== b); else { C.casa.push(b); P.efecto(CLASE[b] === 'campo' ? { huerta: -4, vecinos: 1 } : { empresa: -4 }); } return ''; }
export function pegaPlaya(P) { const n = P.comercio.playa; return n >= 3 ? 'No caben más' : P.dinero < PLAYA.dinero[n] ? 'Te falta dinero' : ''; }
export function playa(P) { const mal = pegaPlaya(P); if (mal) return mal; P.dinero -= PLAYA.dinero[P.comercio.playa++]; return ''; }
export const costeLineas = (P) => Object.values(P.comercio.lineas).reduce((s, n) => s + n * LINEA.mes, 0) * P.mod('flete', 1) + P.comercio.playa * 14 + gastoPuerto(P);
