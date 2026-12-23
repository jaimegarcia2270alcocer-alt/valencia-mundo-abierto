// El carbón de las primeras centrales. La Zona empieza con una reserva; cuando baja, se compra lo que se quema.
// Precio real de partida: 523 pesetas por tonelada para centrales térmicas en 1967 (docs/DATOS.md). El resto es del juego.
import { SERVICIOS } from './economia.js';

export const RESERVAS = [1, 3, 6], INICIAL = 120;
export const nuevoCarbon = () => ({ t: INICIAL, reserva: 3, quema: 0, pago: 0, corte: 0 });
const hay = (P, ...l) => l.some((k) => P.hechos.includes(k));

/** Miles de pesetas por tonelada, puesta aquí. En camión sale más cara que en tren o en barco. */
export const precioCarbon = (P) => { const y = P.anyo(); return 0.6 * (y < 1973 ? 1 : y < 1986 ? 1.4 : 1.15) * (hay(P, 'trengrau', 'trensur', 'puerto') ? 0.85 : 1); };
/** Toneladas que se queman al mes con la luz que se está gastando. */
export function quema(P) {
  let t = 0; for (const p of P.red.parcelas.values()) { const S = p.sv && p.n ? SERVICIOS[p.sv] : null; if (!S?.carbon) continue; const r = P.redes[P.red.tramos.get(p.t)?.red]?.luz; if (r?.da) t += S.luz * S.carbon * Math.min(1, r.pide / r.da); }
  return t;
}
export const mesesCarbon = (P) => { const q = quema(P); return q > 0.05 ? P.carbon.t / q : Infinity; };
/** Sin carbón se quema leña y lo que haya: algo de luz queda. */
export const fuerzaCarbon = (P) => (P.carbon.t > 0 ? 1 : 0.45);

export function cerrarCarbon(P) {
  const C = P.carbon, q = C.quema = quema(P), antes = C.t; C.t = Math.max(0, C.t - q); C.pago = 0; if (C.corte > 0) { C.corte--; if (!C.t && antes) P.noticia('Se acaba el carbón', 'La fábrica de luz quema leña, cajas de naranjas y una silla de la alcaldía. Alumbra menos de la mitad.', 'empresa', 8); return; }
  const compra = Math.max(0, q * (P.dinero < 0 ? 1 : C.reserva) - C.t); // el proveedor fía lo justo aunque la caja esté vacía
  C.t += compra; C.pago = compra * precioCarbon(P);
}

const tira = (P) => quema(P) > 1;
export const AZAR_CARBON = [
  { id: 'k_minas', de: 'hacienda', tipo: 'basado', peso: 5, cuando: (P) => tira(P) && P.anyo() < 1990, titulo: 'No llega el carbón', con: (P) => { const m = Math.min(99, Math.round(mesesCarbon(P))), extra = Math.max(20, Math.round((quema(P) * 4 * precioCarbon(P) * 2) / 10) * 10); return { texto: `Los mineros están en huelga y los vagones no salen. Tienes carbón para ${m === 1 ? 'un mes' : `${m} meses`} y la huelga va para cuatro. Las huelgas mineras de aquellos años fueron reales, como la de Asturias en 1962; esta es del juego.`, op: [
    { t: 'Apretarse y esperar', e: { carbon: 4, influencia: 3 } }, { t: `Traerlo de fuera al doble (${extra})`, e: { dinero: -extra, comercio: 3 } }, { t: 'Apoyar a los mineros', e: { carbon: 3, vecinos: 6, malestar: -5, madrid: -9 } }] }; } },
  { id: 'k_sabanas', de: 'orden', tipo: 'inventado', peso: 5, cuando: (P) => tira(P) && P.anyo() < 1980 && !('k_sabanas' in P.vistos), titulo: 'Sábanas grises', texto: 'La ropa tendida junto a la fábrica de luz sale más oscura de lo que entró. Las vecinas han colgado una sábana en tu balcón. Era blanca.', op: [
    { t: 'Un filtro en la chimenea (180)', e: { dinero: -180, vecinos: 6, mod: ['Chimenea con filtro', 60, { calidad: 1 }] } }, { t: 'Quemar solo de noche', e: { vecinos: 3, empresa: -5 } }, { t: 'Declarar el gris color oficial', e: { vecinos: -5, influencia: 5, comercio: 3 } }] },
];
