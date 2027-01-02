// Las aerolíneas: qué rutas salen del aeropuerto, con quién y a qué precio. Las compañías son inventadas; las ciudades, no.
import { rinde } from './sitios.js';
import { faseAeropuerto } from './vias.js';
import { noticia } from './prensa.js';

const lim = (v, a, b) => Math.max(a, Math.min(b, v));
/** gente: viajeros que mueve al mes con el aeropuerto lleno. turista: de cada uno, cuánto gasta aquí. pide: fase del aeropuerto. */
export const RUTAS = {
  madrid: { nombre: 'Madrid', gente: 60, turista: 0.5, negocio: 1.4, pide: 1, desde: 1964 },
  palma: { nombre: 'Palma', gente: 45, turista: 0.6, negocio: 0.5, pide: 1, desde: 1965 },
  paris: { nombre: 'París', gente: 70, turista: 1.2, negocio: 0.9, pide: 2, desde: 1967, con: 'europa' },
  londres: { nombre: 'Londres', gente: 95, turista: 1.5, negocio: 1, pide: 2, desde: 1968, con: 'europa' },
  frankfurt: { nombre: 'Fráncfort', gente: 80, turista: 1.3, negocio: 1.3, pide: 2, desde: 1970, con: 'europa' },
  roma: { nombre: 'Roma', gente: 60, turista: 1.1, negocio: 0.6, pide: 3, desde: 1978, con: 'europa' },
  amsterdam: { nombre: 'Ámsterdam', gente: 70, turista: 1.3, negocio: 1, pide: 3, desde: 1984, con: 'europa' },
  casablanca: { nombre: 'Casablanca', gente: 45, turista: 0.8, negocio: 0.9, pide: 3, desde: 1988 },
  bucarest: { nombre: 'Bucarest', gente: 60, turista: 0.6, negocio: 0.7, pide: 3, desde: 2000, con: 'europa' },
  estocolmo: { nombre: 'Estocolmo', gente: 55, turista: 1.6, negocio: 1, pide: 4, desde: 2004, con: 'europa' },
  nuevayork: { nombre: 'Nueva York', gente: 75, turista: 2.4, negocio: 2.2, pide: 4, desde: 2008, con: 'eeuu' },
};
/** precio: cuánta gente se anima. pide: lo que hay que ponerle al mes por cada cien viajeros. fia: lo que aguanta cuando va mal. */
export const COMPANIAS = {
  levante: { nombre: 'Aire de Levante', lema: 'La nuestra. Sale tarde, pero sale.', precio: 0.85, pide: 9, turista: 1, negocio: 1.15, fia: 1, desde: 1964, color: '#1f6fa8' },
  meridiana: { nombre: 'Meridional', lema: 'Asientos anchos y azafatas serias.', precio: 0.7, pide: 0, turista: 1.25, negocio: 1.4, fia: 0.55, desde: 1964, color: '#7a2a2a' },
  sol: { nombre: 'Vuelos Charter Sol y Sombra', lema: 'Ida, playa, vuelta y quemadura.', precio: 1.2, pide: 4, turista: 1.35, negocio: 0.2, fia: 0.5, desde: 1967, color: '#e08a1e' },
  barata: { nombre: 'Volandito', lema: 'El billete cuesta un café. La maleta, dos cafeteras.', precio: 1.9, pide: 13, turista: 0.72, negocio: 0.55, fia: 0.3, desde: 1997, color: '#3a8f4a' },
};
export const huecos = (P) => [0, 2, 4, 7, 11][faseAeropuerto(P)];
export const nuevosVuelos = () => ({ rutas: {}, gente: 0, turismo: 0, negocio: 0, coste: 0 });

/** Viajeros de una ruta este mes. */
export function viajeros(P, k, c = P.vuelos.rutas[k]?.con) {
  const R = RUTAS[k], C = COMPANIAS[c]; if (!C) return 0;
  return R.gente * C.precio * lim(P.pob / 14000, 0.25, 2.6) * lim(0.6 + (P.anyo() - 1964) * 0.014, 0.6, 1.5) * (R.con ? lim(0.6 + P.exterior[R.con] / 125, 0.6, 1.4) : 1) * lim(1.15 - P.orden.crimen / 130, 0.4, 1.1);
}
export const cuesta = (P, k, c) => viajeros(P, k, c) * COMPANIAS[c].pide / 100 * P.productividad();
export function pegaRuta(P, k, c) {
  const R = RUTAS[k], C = COMPANIAS[c], V = P.vuelos.rutas;
  if (!P.abierto('aerolineas')) return 'Todavía no hay aerolíneas'; if (faseAeropuerto(P) < R.pide) return `Hace falta ampliar el aeropuerto (${['', '', 'vuelos al extranjero', 'terminal nueva', 'terminal regional'][R.pide]})`;
  if (P.anyo() < R.desde) return `A partir de ${R.desde}`; if (P.anyo() < C.desde) return `${C.nombre} aún no existe`; if (V[k]?.con === c) return 'Ya vuela';
  if (!V[k] && Object.keys(V).length >= huecos(P)) return 'No quedan puertas: amplía el aeropuerto'; if (V[k] && P.luna() - V[k].luna < 6) return 'Acaba de empezar'; if (P.influencia < 5) return 'Faltan 5 de política'; return '';
}
export function abrirRuta(P, k, c) {
  const mal = pegaRuta(P, k, c); if (mal) return mal; P.influencia -= 5; const antes = P.vuelos.rutas[k]; P.vuelos.rutas[k] = { con: c, luna: P.luna(), humor: 60 };
  noticia(P, `${antes ? 'Cambia de manos' : 'Despega'} el vuelo a ${RUTAS[k].nombre}`, `${COMPANIAS[c].nombre}: «${COMPANIAS[c].lema}»`, 'empresa', 4); cerrarVuelos(P, false); return '';
}
export function cerrarRuta(P, k) { delete P.vuelos.rutas[k]; cerrarVuelos(P, false); return ''; }

/** Cada mes: cuánta gente vuela, qué deja, qué cuesta, y si alguna compañía se cansa. */
export function cerrarVuelos(P, mes = true) {
  const V = P.vuelos; let gente = 0, turismo = 0, negocio = 0, coste = 0;
  for (const [k, r] of Object.entries(V.rutas)) {
    const n = viajeros(P, k) * rinde(P, 'aeropuerto'), R = RUTAS[k], C = COMPANIAS[r.con], c = cuesta(P, k, r.con); r.gente = Math.round(n); gente += n; coste += c; turismo += n * 0.11 * R.turista * C.turista; negocio += n * R.negocio * C.negocio;
    if (!mes) continue; const meta = 50 + (n / R.gente - 0.8) * 45 - (P.saldo < 0 ? 12 : 0) - (P.orden.crimen > 35 ? 15 : 0) - Math.max(0, P.impuestos.comercio - 11) * 4 + C.fia * 14; r.humor = lim(r.humor + (meta - r.humor) * 0.08, 0, 100);
    if (r.humor < 24 && P.luna() - r.luna > 14 && P.azar() < 0.1) { delete V.rutas[k]; noticia(P, `Se acaban los vuelos a ${R.nombre}`, `${C.nombre} dice que no le salen las cuentas. Han avisado por carta, y la carta venía en barco.`, 'empresa', 6); }
  }
  Object.assign(V, { gente: Math.round(gente), turismo, negocio, coste }); // el turismo y los clientes de oficina se notan en la ciudad
}
