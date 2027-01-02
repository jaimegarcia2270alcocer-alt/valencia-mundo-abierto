// Responde a todos los sucesos con todas las opciones. Va repartido en varios archivos para que se prueben a la vez.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mapa, mayor } from './ayuda.js';
import { AZAR_LAGO, comprarLago, FECHAS_LAGO } from '../src/simulacion/albufera.js';
import { AZAR_FUTURO, FECHAS_2 } from '../src/simulacion/historia.js';
import { FECHAS_4 } from '../src/simulacion/historia2.js';
import { FECHAS_5 } from '../src/simulacion/leyes.js';
import { AZAR_CARBON } from '../src/simulacion/carbon.js';
import { AZAR_PLAN, firmar } from '../src/simulacion/plan.js';
import { AZAR_CAJA } from '../src/simulacion/caja.js';
import { AZAR_GRANDES, empezarGrande } from '../src/simulacion/grandes.js';
import { DISTURBIOS } from '../src/simulacion/orden.js';
import { Partida } from '../src/simulacion/partida.js';
import { AZAR_2, FECHAS_3 } from '../src/simulacion/sucesos2.js';

export const PARTES = 4;
export function probar(parte) {
  const todos = [...FECHAS_2, ...FECHAS_3, ...AZAR_2, ...DISTURBIOS, ...AZAR_FUTURO, ...FECHAS_LAGO, ...AZAR_LAGO, ...FECHAS_4, ...FECHAS_5, ...AZAR_GRANDES, ...AZAR_CAJA, ...AZAR_CARBON, ...AZAR_PLAN];
  test(`todos los sucesos se pueden responder con cualquier opción (${parte + 1} de ${PARTES})`, () => {
    const base = mayor(); assert.equal(comprarLago(base), ''); base.avance = 30 * 12; base.dinero = 190000; for (const h of ['cesion', 'jardin']) if (!base.hechos.includes(h)) base.hechos.push(h); if (!base.abierto('grandes')) base.capitulos.push('grandes'); base.pob = Math.max(base.pob, 18000); assert.equal(empezarGrande(base, 'paella', 'concurso'), ''); base.grandes.pide = 'paella'; base.capitulos.push('plan'); base.cuatro.mano = ['techo', 'barrio']; base.dinero = 190000; assert.equal(firmar(base, 'techo', 1), ''); base.cuatro.pide = 'medio'; base.dinero = 90000; base.puntos.desarrollo = 240; let texto;
    for (const s of todos.filter((_, i) => i % PARTES === parte)) for (let i = 0, n = 1; i < n; i++) {
      const P = Partida.cargar(mapa, (texto ??= base.guardar())); P.avance = Math.max(12, (s.mes ?? 2030 * 12) - 1964 * 12); P.suceso = { id: s.id }; const f = P.fichaSuceso(); n = f.op.length; assert.ok(f.titulo && f.texto, s.id); if (f.op[i].no) continue;
      P.responder(i); assert.ok(!P.suceso, s.id); P.avanzar(); assert.ok(Number.isFinite(P.dinero) && Number.isFinite(P.orden.crimen) && Number.isFinite(P.albufera.agua), `${s.id} ${i}`);
    }
  });
}
