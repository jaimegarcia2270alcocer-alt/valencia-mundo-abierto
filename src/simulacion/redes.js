// Agua y luz. Van por debajo de las calles: los caminos de tierra no llevan ni tuberías ni cables.
import { ZONA } from './red.js';
import { SERVICIOS } from './economia.js';
import { fuerzaCarbon } from './carbon.js';
import { repartirLuz } from './electrica.js';

export const GASTO = { agua: { casa: 0.15, 2: 0.12, 3: 0.35, 5: 0.2, 6: 0.08 }, luz: { casa: 0.12, 2: 0.35, 3: 1.1, 5: 0.5, 6: 0.4 } }; // por persona o puesto: m³ al día y kW
const PUESTOS = { 2: [0, 10, 22, 44], 3: [0, 18, 36, 70], 6: [0, 28, 70, 150] };

/** De 0 a 1: lo que rinde este mes una central que depende del sol, del viento o del río. */
export function clima(P, de) {
  const m = P.luna() % 12, n = P.luna(); if (de !== 'rio' && de && P.mod('baterias', 0)) return 0.96;
  return de === 'sol' ? 0.76 + 0.24 * Math.cos(((m - 5.5) / 12) * 6.2832) : de === 'viento' ? 0.78 + 0.22 * Math.sin(n * 2.4 + Math.sin(n * 0.7)) : de === 'rio' ? P.mod('aguaRio', 1) : 1;
}

/** Agrupa las calles unidas entre sí y suma lo que da y lo que gasta cada grupo. */
export function calcularRedes(P) {
  const { red } = P, grupo = new Map(), redes = [];
  for (const t of red.tramos.values()) t.red = -1;
  for (const inicio of red.tramos.values()) {
    if (!inicio.tipo || inicio.red >= 0) continue;
    const id = redes.length, cola = [inicio]; inicio.red = id;
    redes.push({ agua: { da: 0, pide: 0 }, luz: { da: 0, pide: 0 } });
    while (cola.length) { const t = cola.pop(); for (const n of [t.a, t.b]) { if (grupo.get(n) === id) continue; grupo.set(n, id); for (const k of red.nodos.get(n).tramos) { const o = red.tramos.get(k); if (o.tipo && o.red < 0) { o.red = id; cola.push(o); } } } }
  }
  const uso = { agua: P.mod('gastoAgua', 1), luz: P.mod('gastoLuz', 1) };
  for (const p of red.parcelas.values()) {
    const r = redes[red.tramos.get(p.t)?.red];
    if (!r || !p.z || p.z === ZONA.HUERTA || !p.n) continue;
    if (p.sv) { const S = SERVICIOS[p.sv]; if (S.agua) r.agua.da += S.agua * clima(P, S.varia); if (S.luz) r.luz.da += S.luz * (S.carbon ? fuerzaCarbon(P) : 1) * clima(P, S.varia) * P.mod('electricidad', 1); if (S.gasta) r.luz.pide += S.gasta; }
    for (const k of ['agua', 'luz']) r[k].pide += p.z === ZONA.VIVIENDA ? p.o * GASTO[k].casa : (p.sv ? SERVICIOS[p.sv].empleo : PUESTOS[p.z][p.n]) * GASTO[k][p.z];
  }
  for (const r of redes) for (const k of ['agua', 'luz']) r[k].pide *= uso[k];
  P.produce = redes.reduce((s, r) => s + r.luz.da, 0); repartirLuz(P, redes);
  P.redes = redes;
  P.suministro = Object.fromEntries(['agua', 'luz'].map((k) => [k, redes.reduce((s, r) => ({ da: s.da + r[k].da, pide: s.pide + r[k].pide }), { da: 0, pide: 0 })]));
}

/** De 0 a 1: cuánta agua o luz de la que necesita llega a la parcela. */
export function llega(P, p, k) {
  const r = P.redes[P.red.tramos.get(p.t)?.red];
  if (!r || !r[k].da) return 0;
  return r[k].pide <= r[k].da ? 1 : r[k].da / r[k].pide;
}

/** Qué le falta para poder construir o llenarse: 'calle', 'agua', 'luz' o ''. */
export function faltaRed(P, p) {
  if (p.z === ZONA.HUERTA) return '';
  const r = P.redes[P.red.tramos.get(p.t)?.red];
  if (!r) return 'calle';
  for (const k of ['agua', 'luz']) if (r[k].pide >= r[k].da * 0.99) return k;
  return '';
}
