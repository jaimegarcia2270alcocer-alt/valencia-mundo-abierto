// La gente: quién vive en cada edificio, en qué trabaja, cuánto gana y por qué viene o se va.
// Sueldos en miles de pesetas al mes. El mínimo legal era de 60 pesetas al día (unas 1.800 al mes) de 1963 a 1966.
import { ZONA } from './red.js';
import { CLASES_CASA, caben, cabenEnObra } from './economia.js';
import { faltaRed } from './redes.js';
import { conSueldoFuera } from './expats.js';

const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
export const NIVELES = [
  { nombre: 'Jornaleros', uno: 'jornaleros', base: 2.2, fuera: 0.75, texto: 'Huerta, obras y carga. Vienen con poco y aceptan casi cualquier casa.' },
  { nombre: 'Obreros', uno: 'obreros', base: 3.6, fuera: 1.7, texto: 'Talleres, tiendas y oficios. Buscan un piso normal.' },
  { nombre: 'Titulados', uno: 'titulados', base: 8, fuera: 4.4, texto: 'Médicos, maestras, ingenieros. Quieren buenas casas y barrios tranquilos.' },
];
export const RENTA = [0.35, 0.75, 2.2]; // alquiler mensual de cada nivel de familia
export const ACEPTA = [[1, 0.35, 0, 0], [0.55, 1, 0.12, 0], [0.03, 0.45, 1, 0.8]]; // por nivel: cuánto le encaja cada clase de vivienda
export const ACTIVOS = 0.38; // de cada 100 vecinos, los que trabajan o buscan trabajo
export const MEZCLA = { huerta: [1, 0, 0], comercio: [0.25, 0.65, 0.1], servicio: [0.1, 0.4, 0.5], oficina: [0.25, 0.4, 0.35], despacho: [0.06, 0.4, 0.54], obra: [0.7, 0.27, 0.03] };
export const MINIMO = [1.8, 2.5, 3.2], TOPE_ALQUILER = [9, 1.2, 0.9]; // según el nivel de cada norma
const COMIDA = 0.9;

/** Parte de los puestos de un sector que hay gente para cubrir. */
export const cubre = (P, mezcla) => mezcla.reduce((s, m, l) => s + m * P.cubierto[l], 0);

/** Sueldos: suben si faltan manos y bajan si sobran. Alquileres: suben cuando no quedan pisos. */
export function mercadoLaboral(P) {
  const c = P.cuenta, activos = c.gente.map((g, l) => (l === 2 ? g - conSueldoFuera(P) : g) * ACTIVOS), minimo = MINIMO[P.leyes.salario], comida = COMIDA * (0.5 + 0.5 * (P.precios.hortaliza / 4));
  let sobra = 0;
  for (let l = 2; l >= 0; l--) { // quien sabe más puede hacer trabajos de menos
    const manos = activos[l] + sobra * 0.6, puestos = c.puestosNivel[l];
    P.cubierto[l] = puestos ? Math.min(1, manos / puestos) : 1;
    P.paroNivel[l] = activos[l] ? limitar((1 - puestos / activos[l]) * 100, 1.5, 100) : 0;
    sobra = Math.max(0, manos - puestos);
  }
  const total = activos.reduce((a, b) => a + b, 0), puestos = c.puestosNivel.reduce((a, b) => a + b, 0), empleados = c.puestosNivel.reduce((s, p, l) => s + p * P.cubierto[l], 0);
  P.paro = total ? limitar((1 - Math.min(empleados, total) / total) * 100, 1.5, 100) : 0;
  c.activos = total; c.puestos = puestos; c.empleados = Math.min(empleados, total);
  for (let l = 0; l < 3; l++) {
    const tira = limitar((c.puestosNivel[l] - activos[l]) / Math.max(25, c.puestosNivel[l]), -0.6, 1);
    P.sueldo[l] = Math.max(minimo, P.sueldo[l] + (NIVELES[l].base * (1 + 0.4 * tira) - P.sueldo[l]) * 0.02);
  }
  const lleno = c.cabe ? c.enCasa / c.cabe : 0;
  P.alquiler += (Math.min(TOPE_ALQUILER[P.leyes.alquiler], 0.8 + 1.1 * limitar((lleno - 0.8) / 0.2, 0, 1) + (P.expats?.alquiler ?? 0)) - P.alquiler) * 0.04;
  /** De 0 a 1,3: cuánto apetece venir, comparando lo que queda tras pagar casa y comida con lo que tienen en su pueblo. */
  P.apetece = NIVELES.map((n, l) => limitar(((P.sueldo[l] - RENTA[l] * P.alquiler - comida) / n.fuera - 0.6) / 0.8, 0, 1.3) * limitar(0.6 + (P.calidad - 30) / 50, 0.3, 1.2) * (1 - Math.max(0, P.impuestos.vivienda - 9) * 0.035));
  P.quieren = NIVELES.map((n, l) => (Math.max(0, c.puestosNivel[l] * 1.1 - activos[l]) / ACTIVOS) * Math.min(1, P.apetece[l]) + (l === 2 ? Math.max(0, P.expats?.llega ?? 0) : 0));
}

/** De 0 a 1: cuánto se aguanta vivir ahí. Quien paga más, aguanta menos. */
const agrada = (p) => (p.e === 3 ? limitar((p.q - 38) / 24, 0, 1) : limitar((p.q - 14) / 34, 0, 1));

/** Una semana de mudanzas: gente que llega, se cambia de casa o se va. */
export function mudanzas(P) {
  const libres = [], hueco = [0, 0, 0, 0];
  for (const p of P.red.parcelas.values()) {
    if (p.z !== ZONA.VIVIENDA || !p.n) continue;
    const gusta = agrada(p), sitio = caben(p) * gusta;
    // se van quienes no encuentran trabajo y quienes no aguantan el edificio
    for (let l = 0; l < 3; l++) p.g[l] *= 1 - Math.max(0, P.paroNivel[l] - 9) * 0.0008;
    p.o = p.g[0] + p.g[1] + p.g[2];
    if (p.o > sitio + 0.5) { const f = 1 - 0.04 * (1 - sitio / p.o); p.g = p.g.map((v) => v * f); }
    else if (!faltaRed(P, p)) { libres.push([p, sitio - p.o]); hueco[p.e] += sitio - p.o; }
    // con escuela cerca, los hijos de jornaleros aprenden un oficio; con politécnica, una carrera
    if (p.esc) { const v = p.g[0] * 0.0014; p.g[0] -= v; p.g[1] += v; }
    if (p.pol) { const v = p.g[1] * 0.001; p.g[1] -= v; p.g[2] += v; }
    if (p.ins) { const v = p.g[1] * 0.0006; p.g[1] -= v; p.g[2] += v; }
    p.o = p.g[0] + p.g[1] + p.g[2];
  }
  const alojar = (l, n) => { // reparte n personas del nivel l entre las casas que le encajan; devuelve cuántas caben
    const peso = hueco.map((h, e) => h * ACEPTA[l][e]), s = peso.reduce((a, b) => a + b, 0);
    if (s < 0.01 || n <= 0) return 0;
    let entran = 0;
    const parte = peso.map((w, e) => Math.min(hueco[e], (n * w) / s));
    for (const x of libres) { const [p, h] = x; if (h <= 0 || !hueco[p.e]) continue; const v = (parte[p.e] * h) / hueco[p.e]; p.g[l] += v; p.o += v; x[1] -= v; entran += v; }
    for (let e = 0; e < 4; e++) hueco[e] = Math.max(0, hueco[e] - parte[e]);
    return entran;
  };
  // primero, quien ya vive en una chabola
  for (const l of [0, 1]) { const v = alojar(l, P.chabolas[l] * 0.12); P.chabolas[l] = Math.max(0, P.chabolas[l] - v - P.chabolas[l] * Math.max(0, P.paroNivel[l] - 6) * 0.002); }
  let fuera = 0;
  const ritmo = 0.07 * P.mod('llegadas', 1);
  for (const l of [2, 1, 0]) { const n = P.quieren[l] * ritmo, v = alojar(l, n); if (l < 2) fuera += n - v; }
  // si hay mucho trabajo y ningún piso durante semanas, la gente se hace su propia casa
  P.sinCasa = fuera > 2 ? Math.min(60, P.sinCasa + 1) : Math.max(0, P.sinCasa - 2);
  if (P.sinCasa > 40) { const n = fuera * 0.35, q = P.quieren[0] + P.quieren[1] || 1; P.chabolas[0] += (n * P.quieren[0]) / q; P.chabolas[1] += (n * P.quieren[1]) / q; }
}

/** Presión de vivienda: gente que vendría menos los sitios que hay o se están construyendo. */
export function faltaVivienda(P) {
  let sitio = 0;
  for (const p of P.red.parcelas.values()) if (p.z === ZONA.VIVIENDA) sitio += ((p.n ? Math.max(0, caben(p) * agrada(p) - p.o) : 0) + cabenEnObra(p)) * (p.e >= 2 ? 0.4 : 1);
  return P.quieren.reduce((a, b) => a + b, 0) + P.chabolas[0] + P.chabolas[1] - sitio;
}

/** Quién vive en un edificio, para contarlo en su ficha. */
export const quienVive = (p) => NIVELES.map((n, l) => [n.nombre, p.g[l]]).filter(([, v]) => v >= 0.5);
export const vecinosDe = (e) => NIVELES.map((n, l) => [n.uno, ACEPTA[l][e]]).filter(([, a]) => a >= 0.35).sort((a, b) => b[1] - a[1]).map(([n]) => n).join(', ').replace(/, ([^,]*)$/, ' y $1');
export { CLASES_CASA };
