// Lo prometido y todavía sin cumplir, con su plazo. Solo mira la partida: cumplirlo o no es cosa de quien juega.
import { promesas } from './lucha.js';
import { GRUPOS, normaDe } from './grupos.js';
import { MONUMENTOS } from './monumentos.js';
import { EDIFICIOS as E } from './catalogo.js';
import { cuando } from './tiempo.js';
import { DESTINOS, ELECCIONES, PLANES, planVa, programaVa } from './partida.js';

/** Con qué se arregla cada encargo: una pieza para construir o una hoja. */
const DONDE = { 'e-factura': 'construir', 'e-techo': 'pieza:casita', 'e-tiendas': 'pieza:comercio', 'e-social': 'pieza:social', 'e-escuela': 'pieza:escuela', 'm-techo': 'pieza:casita', 'm-veb': 'pieza:veb', 'm-casas': 'pieza:casita', 'm-cultura': 'pieza:cultura' };
const PIEZA = { techo: 'pieza:casita', maquinas: 'panel:ciudad', luz: 'pieza:mercado', casas: 'pieza:casita', hierro: 'pieza:veb', pan: 'pieza:tienda' };

/** Cada una: título, qué hay que hacer, meses que quedan, parte hecha de 0 a 1, qué pasa si no y adónde ir. */
export function pendientes(P) {
  if (P.unida) return []; const l = P.lados[P.lado], r = [], tope = (v) => Math.max(0, Math.min(1, v)), faltan = (h) => Math.max(0, Math.ceil(h - P.mes));
  if (l.tel) r.push({ id: l.tel.id, titulo: P.lado ? 'Encargo de Moscú' : 'Encargo de Washington', pide: l.tel.t, queda: faltan(l.tel.hasta), van: tope(l.tel.va / l.tel.n), va: Math.max(0, Math.min(l.tel.va, l.tel.n)), n: l.tel.n, si: `Si se pasa el plazo, ${P.lado ? 'Moscú' : 'Washington'} se fía menos.`, ir: DONDE[l.tel.id] ?? '' });
  if (l.prog) r.push({ id: 'prog', titulo: 'Plan Marshall', pide: `Prometido: ${DESTINOS[l.prog.k].de}, ${l.prog.meta - l.prog.de}.`, queda: faltan(l.prog.hasta), van: tope(programaVa(P)), si: 'El inspector cuenta en julio. Si faltan, manda menos.', ir: PIEZA[l.prog.k] });
  if (l.plan) r.push({ id: 'plan', titulo: 'El plan del Este', pide: `Prometido: ${PLANES[l.plan.k].de}${l.plan.k === 'pan' ? '' : `, ${l.plan.meta - l.plan.de}`}.`, queda: faltan(l.plan.hasta), van: tope(planVa(P)), si: 'Al acabar habrá que publicar el resultado. O uno parecido.', ir: PIEZA[l.plan.k] });
  const v = !P.lado && P.mes > cuando(1946, 3) && ELECCIONES.find((m) => m > P.mes); if (v && v - P.mes < 12) r.push({ id: 'urnas', titulo: 'Elecciones', pide: 'Se vota al alcalde. Cuenta cómo de contenta está la gente.', queda: faltan(v), van: tope(l.ani / 45), si: 'Se decide con el ánimo que haya ese mes.', ir: 'panel:ciudad' });
  for (const m of promesas(l)) r.push({ id: `lu-${m.id}`, titulo: m.p.q, pide: m.p.pide, queda: faltan(m.hasta), van: tope(m.va), si: 'Prometido a los vecinos. Lo tienen por escrito.', ir: m.p.ir });
  const d = l.gr?.pide; if (d?.jura) r.push({ id: 'grupo', titulo: GRUPOS[d.g].n, pide: `Se les prometió: ${normaDe(d.id).n.toLowerCase()}, ${normaDe(d.id).op[d.v][0].toLowerCase()}.`, queda: faltan(d.hasta), van: l.gr.ley?.id === d.id ? 0.6 : 0, si: 'Hay que proponer la ley y que salga. Si no, lo cobrarán en la siguiente votación.', ir: 'panel:despacho' });
  return r.sort((a, b) => a.queda - b.queda);
}

/** Lo que ya está en marcha y se acaba solo: [clase, título, detalle, parte hecha de 0 a 1, meses que faltan, adónde ir]. */
export function enMarcha(P) {
  const l = P.unida ?? P.lados[P.lado], r = [], j = Math.max(0.1, l.brig), y = l.gr?.ley;
  if (y) r.push({ c: 'ley', t: normaDe(y.id).n, d: `Se vota: ${normaDe(y.id).op[y.v][0].toLowerCase()}`, van: (P.mes - y.m) / (y.hasta - y.m), queda: y.hasta - P.mes, ir: 'panel:despacho' });
  for (const k in P.mon) if (P.mon[k] !== 1 && (P.unida || MONUMENTOS[k].l === l.k)) { const q = P.mon[k]; r.push({ c: 'monumento', t: MONUMENTOS[k].nombre, d: 'Se recupera', van: 1 - q.h / q.t, queda: q.h / Math.min(2.5, j * 0.4) }); }
  let antes = 0; for (const id of l.cola) { const p = P.red.parcelas.get(id); if (!p) continue; const h = p.obra?.h ?? p.rf ?? p.e ?? 0, t = p.obra?.t || h || 1; antes += h; r.push({ c: 'obra', t: p.obra ? E[p.obra.k].nombre : p.rf ? `${E[p.k]?.nombre ?? 'Edificio'}, mejora` : 'Derribo', d: P.mapa.barrios[p.b]?.[0] ?? '', van: 1 - h / t, queda: Math.max(h / 2.5, antes / j), id }); }
  for (const c of P.unida?.cortes ?? []) if (c.q) r.push({ c: 'calle', t: c.n, d: 'Se cose la calle', van: 1 - c.q / 3, queda: c.q });
  return r;
}
