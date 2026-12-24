// La ría cuando crece. En la prensa constan casi medio centenar de inundaciones entre 1403 y 2014 (fuente en docs/BILBAO.md); las del juego no tienen fecha real y se cuentan sin bromas.
import { aviso, azar, fecha, hecho, poblacion } from './partida.js';
import { caro, escala, redondo } from './economia.js';
export const OBRAS_R = {
  muros: { n: 'Muros de la orilla', x: 'Piedra más alta en las calles de abajo.', tope: 3, p: 9000, quita: 0.55 }, draga: { n: 'Dragar el fondo', x: 'Con más hondo, el agua sale antes al mar.', tope: 3, p: 12000, quita: 0.45 },
  arroyos: { n: 'Encauzar los arroyos', x: 'Los que bajan de golpe por detrás de las casas.', tope: 2, p: 15000, quita: 0.4 }, aviso: { n: 'Aviso río arriba', x: 'Alguien mira el agua en Arrigorriaga y toca la campana aquí.', tope: 1, p: 2600, quita: 0 },
};
export const abiertoR = (P) => P.enc > 6 && poblacion(P) > 250;
export const nivelR = (P, k) => P.riada?.[k] ?? 0;
export const defensa = (P) => Object.entries(OBRAS_R).reduce((t, [k, o]) => t + nivelR(P, k) * o.quita, P.m.muros ? 0.3 : 0);
/** La crecida más fuerte que se aguanta sin daños, en escalones de una a tres. */
export const aguanta = (P) => defensa(P) + 0.7;
export const precioR = (P, k) => redondo(OBRAS_R[k].p * (1 + nivelR(P, k) * 1.4) * caro(P) * escala(P) ** 0.35);
export function obraR(P, k) { const o = OBRAS_R[k]; if (!o) return 'Esa obra no está en el plano.'; if (nivelR(P, k) >= o.tope) return 'Más no se puede. Lo siguiente es mudarse.'; const v = precioR(P, k); if (P.din < v) return 'No llega el dinero.'; P.din -= v; P.gastado = (P.gastado ?? 0) + v * 0.5; (P.riada ??= {})[k] = nivelR(P, k) + 1; hecho(P, `Defensas de la ría: ${o.n.toLowerCase()}`, 2); return ''; }
/** Lo que puede venir este mes: en otoño e invierno, más. */
export const peligro = (P) => [0.6, 0.45, 0.35, 0.15, 0.1, 0.1, 0.05, 0.2, 0.35, 0.7, 1, 0.8][fecha(P.dia).m - 1];
export function mesRiada(P) {
  if (!abiertoR(P) || P.decision || P.dia - P.ultimo < 40 || P.dia - (P.m.riada ?? P.m.primeraR ?? (P.m.primeraR = P.dia)) < 1620) return; if (azar(P) > peligro(P) * 0.045) return;
  const f = 0.9 + azar(P) * 2.7, n = f - aguanta(P); P.m.riada = P.dia; if (n <= 0) { aviso(P, 'La ría ha crecido esta noche. Las defensas han aguantado y por la mañana solo había barro en las escaleras.', 'bien'); hecho(P, 'Crece la ría y las defensas aguantan', 3, null, 'basado', `Aguantan crecidas de fuerza ${aguanta(P).toFixed(1).replace('.', ',')}. Esta era de ${f.toFixed(1).replace('.', ',')}.`); P.m.aguanta = (P.m.aguanta ?? 0) + 1; return; }
  P.decision = { id: 'riada', n: n > 1.5 ? 3 : n > 0.75 ? 2 : 1 };
}
export const RIADA = { id: 'riada', tipo: 'basado', grave: 1, peso: 7, si: () => false, de: 'La campana de San Antón', titulo: (P) => ['', 'El agua entra en las calles de abajo', 'La ría se desborda', 'Riada'][P.decision.n],
  texto: (P) => `Lleva tres días lloviendo en el monte y la marea sube a la vez. ${['', 'Hay un palmo de agua en los portales de las calles de abajo.', 'El agua llega al mostrador de las tiendas y entra en los almacenes.', 'El agua llega al primer piso en las calles viejas y baja con madera, barro y muebles.'][P.decision.n]} ${nivelR(P, 'aviso') ? 'El aviso de río arriba llegó con dos horas: hay tiempo para sacar a la gente.' : 'Nadie avisó río arriba. Queda poco tiempo.'} Hay que decidir por dónde se empieza.`,
  porque: (P) => `Las defensas aguantan crecidas de fuerza ${aguanta(P).toFixed(1).replace('.', ',')}. Se mejoran en «La ría», en «Crecidas».`,
  op: (P) => { const n = P.decision.n, a = nivelR(P, 'aviso'); return [
    { t: 'Sacar a la gente casa por casa', n: 'Los almacenes se quedan como están.', cuesta: 900 * n, ef: { animo: 4 - n, salud: a ? -2 * n : -4 * n, tension: -3, dura: [['comercio', -0.04 * n, 5 * n]] }, d: 'Toda la noche con barcas y candiles. Al amanecer se ha pasado lista, calle por calle.' },
    { t: 'Con lo que hay: la mitad a las casas, la mitad a los almacenes', ef: { animo: -3 * n, salud: -6 * n, dura: [['comercio', -0.025 * n, 5 * n]] }, d: 'Se ha salvado parte de todo. En las calles de abajo recuerdan qué parte.' },
    { t: 'Abrir las escuelas y la iglesia y pagar mantas, comida y arreglos', n: 'Caro. Se seca antes.', cuesta: 3200 * n, ef: { animo: 5, salud: a ? -1 * n : -3 * n, tension: -6, infl: 2, dura: [['comercio', -0.03 * n, 3 * n]] }, d: 'Han dormido en los pupitres. Los vecinos de arriba han bajado con sopa sin que nadie se lo pidiera.' }]; } };
