// Lo que has prometido y aún no has cumplido, como una lista de tareas. Solo mira la partida: cumplirlo o no es cosa de quien juega.
import { PETICIONES } from './lucha.js';
import { APUESTAS, hecho, quedan } from './plan.js';

/** Dónde se arregla cada promesa. */
const DONDE = { salario: 'normas', alquiler: 'normas', barrio: 'servicio', compra: 'comercio', libertad: 'normas', campo: 'impuestos', bus: 'trafico' };

export function pendientes(P) {
  return [
    ...P.lucha.promesas.map((p) => { const D = PETICIONES[p.que], v = D.va?.(P, p.foto); return { id: `p_${p.que}`, titulo: D.nombre, quien: D.quien, pide: `Toca ${D.pide}.`, queda: p.quedan, van: v === undefined ? null : Math.max(0, Math.min(1, v)), ir: DONDE[p.que], si: 'Si no cumples: huelga y vecinos enfadados.' }; }),
    ...P.cuatro.firmadas.map((a) => { const A = APUESTAS[a.k]; return { id: `a_${a.k}`, titulo: A.nombre, quien: 'El Plan de Desarrollo', pide: `Llegar a ${A.ver(a.meta)}. ${A.pista}`, queda: Math.max(0, Math.round(quedan(P))), van: Math.max(0, Math.min(1, hecho(P, a))), ir: 'plan', si: 'Si no se cumple, no hay premio y se nota en Madrid.' }; }),
  ].sort((a, b) => a.queda - b.queda);
}
