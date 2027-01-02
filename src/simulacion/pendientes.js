// Lo que está en marcha y lo que has prometido y aún no has cumplido, como una lista de tareas. Solo mira la partida: cumplirlo o no es cosa de quien juega.
import { meses as mesesCiencia, TECNICAS } from './ciencia.js';
import { enObras, GRANDES } from './grandes.js';
import { PETICIONES } from './lucha.js';
import { APUESTAS, hecho, quedan } from './plan.js';
import { LEYES, PROYECTOS } from './politica.js';

/** Dónde se arregla cada promesa. */
const DONDE = { salario: 'normas', alquiler: 'normas', barrio: 'servicio', compra: 'comercio', libertad: 'normas', campo: 'impuestos', bus: 'trafico' };

export function pendientes(P) {
  return [
    ...P.lucha.promesas.map((p) => { const D = PETICIONES[p.que], v = D.va?.(P, p.foto); return { id: `p_${p.que}`, titulo: D.nombre, quien: D.quien, pide: `Toca ${D.pide}.`, queda: p.quedan, van: v === undefined ? null : Math.max(0, Math.min(1, v)), ir: DONDE[p.que], si: 'Si no cumples: huelga y vecinos enfadados.' }; }),
    ...P.cuatro.firmadas.map((a) => { const A = APUESTAS[a.k]; return { id: `a_${a.k}`, titulo: A.nombre, quien: 'El Plan de Desarrollo', pide: `Llegar a ${A.ver(a.meta)}. ${A.pista}`, queda: Math.max(0, Math.round(quedan(P))), van: Math.max(0, Math.min(1, hecho(P, a))), ir: 'plan', si: 'Si no se cumple, no hay premio y se nota en Madrid.' }; }),
  ].sort((a, b) => a.queda - b.queda);
}

/** Lo que avanza solo: proyecto, norma en el pleno, gran obra, investigación y próximas elecciones. queda: meses. van: de 0 a 1. */
export function enMarcha(P) {
  const l = [], C = P.enCurso, T = P.cortes.curso, G = enObras(P), K = P.ciencia.curso;
  if (C) { const p = PROYECTOS[C.id]; l.push({ id: 'proyecto', que: 'Proyecto', titulo: p.nombre, queda: p.meses - C.lleva, van: C.lleva / p.meses, ir: 'proyectos' }); }
  if (T) l.push({ id: 'ley', que: 'En el pleno', titulo: `${LEYES[T.k].nombre}: ${LEYES[T.k].niveles[T.nivel].toLowerCase()}`, queda: T.dura - T.lleva, van: T.lleva / T.dura, ir: 'normas' });
  if (G) { const o = P.grandes.obras[G]; l.push({ id: 'grande', que: 'Gran obra', titulo: GRANDES[G].nombre, queda: null, van: o.hecho, ir: 'grandes' }); }
  if (K) l.push({ id: 'ciencia', que: 'Investigación', titulo: TECNICAS[K].nombre, queda: mesesCiencia(P, K), van: P.ciencia.llevo / TECNICAS[K].trabajo, ir: 'ciencia' });
  if (P.regimen() === 'democracia' && P.ultimaVotacion !== null) { const v = P.mes() - P.ultimaVotacion; l.push({ id: 'votar', que: `Votar en ${Math.floor((P.ultimaVotacion + 48) / 12)}`, titulo: 'Próximas elecciones', queda: null, van: Math.min(1, v / 48), ir: 'gobierno' }); }
  return l;
}
