// Cómo vive la gente: lo que cobra, lo que cuesta vivir y lo repartido que está. Importes en miles de pesetas de 1964 al mes.
import { RENTA } from './trabajo.js';

const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
export const FAMILIA = 3.8, SUELDOS = 1.44; // personas y sueldos de una familia media
// En 1964 una familia gastaba de media el 48,6 % en comida, el 14,9 % en ropa y el 7,4 % en casa (Encuesta de Presupuestos Familiares).
const COMIDA = { hortaliza: 0.34, arroz: 0.14, naranja: 0.09, conserva: 0.18 }, FIJO = 0.25; // el resto de la compra no cambia con tu mercado
const NORMAL = [1.55, 1.9, 2.9], ROPA = [0.32, 0.5, 1.1], SUMIN = 0.18, MOVER = [0.1, 0.18, 0.5];
const Z = [-1.64, -1.04, -0.67, -0.39, -0.13, 0.13, 0.39, 0.67, 1.04, 1.64], DISPERSO = [0.18, 0.22, 0.34];

/** Lo que gasta al mes una familia de cada nivel. Con los años se pide más: la nevera, la lavadora, el seiscientos. */
export function cesta(P, l) {
  const precio = FIJO + Object.entries(COMIDA).reduce((s, [b, w]) => s + w * (P.precios[b] / P.base[b]), 0), ar = P.comercio.aranceles;
  return { Comida: NORMAL[l] * precio * P.mod('compra', 1), Alquiler: RENTA[l] * P.alquiler * P.productividad() ** 0.8, 'Agua y luz': SUMIN, 'Ropa y casa': ROPA[l] * (1 + 0.04 * Math.max(0, P.anyo() - 1964)) * (1 + ar.fabrica / 100), 'Ir y venir': MOVER[l] * (1 + limitar(P.trafico.media / 400, 0, 1) * 0.6) };
}
const BASE = [2.29, 3.3, 6.5]; // lo que costaba esa cesta al empezar

export function calcularVida(P) {
  const F = P.productividad(), cobra = P.sueldo.map((s) => s * F);
  const c = P.cuenta, gasto = [0, 1, 2].map((l) => Object.values(cesta(P, l)).reduce((a, b) => a + b, 0));
  const entra = cobra.map((s, l) => s * SUELDOS * (1 - Math.max(0, P.paroNivel[l] - 3) / 160)), gente = c.gente.map((g) => g / FAMILIA);
  // cada nivel se abre en diez escalones; aparte van los parados y los dueños de fábricas, tiendas y pisos
  const lista = [];
  for (let l = 0; l < 3; l++) { const paro = (P.paroNivel[l] / 100) * 0.7; for (const z of Z) lista.push([cobra[l] * Math.exp(DISPERSO[l] * z - DISPERSO[l] ** 2 / 2), (gente[l] * (1 - paro)) / 10]); lista.push([cobra[l] * 0.35, gente[l] * paro]); }
  // impuestos que cargan más a quien más tiene: cada sueldo se acerca un poco a la media
  const t = [0, 0.09, 0.19][P.leyes.reparto] ?? 0;
  const total = gente[0] + gente[1] + gente[2], duenos = Math.max(0.5, total * 0.012), rentas = Math.max(0, P.valorTaller) * 0.17 + P.sectores.Comercios * 0.1 + (P.sectores.Alquileres ?? 0) * 0.35;
  const sueldos = [...lista].sort((a, b) => a[0] - b[0]), mitad = (l) => { const s = l.reduce((a, [, n]) => a + n, 0) / 2; let k = 0; for (const [v, n] of l) { k += n; if (k >= s) return v; } return 0; };
  const mediana = mitad(sueldos), media = sueldos.reduce((s, [v, n]) => s + v * n, 0) / Math.max(0.001, sueldos.reduce((s, [, n]) => s + n, 0));
  if (total > 5) lista.push([limitar((rentas * F) / duenos / SUELDOS, 9, 90 * F), duenos]);
  lista.sort((a, b) => a[0] - b[0]);
  if (t) { const n = lista.reduce((s, [, q]) => s + q, 0), M = lista.reduce((s, [v, q]) => s + v * q, 0) / Math.max(0.001, n); for (const f of lista) f[0] += (M - f[0]) * t; }
  let N = 0, S = 0, area = 0; for (const [v, n] of lista) { area += n * (S + (v * n) / 2); S += v * n; N += n; }
  const gini = N && S ? 1 - (2 * area) / (N * S) : 0;
  const parte = c.gente.map((g) => g / Math.max(1, c.gente[0] + c.gente[1] + c.gente[2])), coste = gasto.reduce((s, g, l) => s + (g / BASE[l]) * (total ? parte[l] : 1 / 3), 0) * 100;
  // a partir de qué sueldo (entre familias hay más diferencia que entre sueldos: unas tienen un sueldo y otras tres) llega cada familia a fin de mes
  const apuro = []; for (let l = 0; l < 3; l++) { const justo = gasto[l] / SUELDOS; apuro[l] = 100 * limitar((Math.log(justo / (cobra[l] + (media - cobra[l]) * t)) / 0.3 + 1.7) / 3.4, 0, 1); }
  const ahogo = apuro.reduce((s, v, l) => s + v * parte[l], 0);
  P.vida = { mediana, media, gini, coste, real: (mediana / coste) * 100, ahogo, apuro, gasto, entra, alquiler: gasto.map((g, l) => ((RENTA[l] * P.alquiler * F ** 0.8) / entra[l]) * 100) };
}

/** Una frase sobre cómo vive cada nivel. */
export function comoVive(P, l) {
  const { gasto, entra } = P.vida, sobra = (entra[l] - gasto[l]) / entra[l];
  return sobra < 0 ? ['Se fía en la tienda y se empeña la radio.', 'Horas extra o no se llega.', 'Vive de lo ahorrado.'][l] : sobra < 0.15 ? ['Come, paga y se queda a cero.', 'Llega a fin de mes con lo justo.', 'Va apretado para lo que esperaba.'][l] : sobra < 0.33 ? ['Guarda algo para la vuelta al pueblo.', 'Paga la nevera a plazos.', 'Tele, nevera y vacaciones cortas.'][l] : ['Ahorra. Algunos traen a la familia.', 'Mira escaparates de coches.', 'Coche en la puerta y apartamento en la playa.'][l];
}
