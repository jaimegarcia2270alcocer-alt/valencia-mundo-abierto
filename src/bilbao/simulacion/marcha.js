// Lo que ya está en marcha y se acaba solo. Mira la partida; no cambia nada.
import { EDIFICIOS as E, OBRAS as O } from './catalogo.js';
import { BARRIOS } from './plano.js';
import { COMARCAS, GESTIONES } from './pais.js';
import { casas, cuadrillas } from './partida.js';
import { pendiente } from './grupos.js';
import { ADELANTOS, ritmoT } from './tecnica.js';
import { CIUDADES } from './mundo.js';
/** c: clase de icono, t: título, d: detalle, van: parte hecha de 0 a 1, queda: días, id: solar que enseñar, ir: hoja que abrir. */
export function enMarcha(P, s) {
  const r = pendiente(P); let n = cuadrillas(P);
  for (const [id, c] of casas(P)) { const q = c.q > 0 ? c.q : c.mq; if (!(q > 0)) continue; const t = c.q > 0 ? E[c.k].d : E[c.k].mejora.d, ya = c.priv || n-- > 0; r.push({ c: 'obra', t: c.q > 0 ? E[c.k].nombre : `${E[c.k].nombre}: ${E[c.k].mejora.n.toLowerCase()}`, d: `${BARRIOS[P.L.solares.get(+id)?.b]?.nombre ?? ''}${c.priv ? ', obra privada' : ya ? '' : ', esperando cuadrilla'}`, van: 1 - q / t, queda: q, id, espera: !ya }); }
  for (const l of ['minas', 'muelles', 'hornos', 'lineas']) for (const [id, q] of Object.entries(P[l])) if (q.q > 0) r.push({ c: 'obra', t: O[q.k].nombre, d: q.priv ? 'La paga una compañía' : 'Obra grande', van: 1 - q.q / (q.de || q.q), queda: q.q, sitio: id });
  for (const [k, c] of Object.entries(P.comarcas)) if (c.q > 0) r.push({ c: 'comarca', t: COMARCAS[k].nombre, d: COMARCAS[k].pide[c.n], van: 1 - c.q / 240, queda: c.q, ir: 'hoja:comarcas' });
  const T = P.tec; if (T?.c) { const a = ADELANTOS[T.c], va = T.va?.[T.c] ?? 0; r.push({ c: 'tecnica', t: a.n, d: 'En el tablero de los ingenieros', van: va / a.p, queda: ((a.p - va) / Math.max(0.01, ritmoT(P, s))) * 30, ir: 'hoja:tecnica' }); }
  const v = P.mundo.viaje; if (v) r.push({ c: 'viaje', t: `Delegación de ${CIUDADES[v.k]?.nombre ?? 'fuera'}`, d: 'De viaje', van: Math.max(0, Math.min(1, (P.dia - v.dia) / Math.max(1, v.vuelve - v.dia))), queda: Math.max(0, (v.vuelve ?? P.dia) - P.dia), ir: 'hoja:mundo' });
  for (const [k, h] of Object.entries(P.leyes)) if (h > P.dia && h - P.dia < 720) r.push({ c: 'madrid', t: GESTIONES[k].nombre, d: 'Conseguido en Madrid. Se acaba', van: 1 - (h - P.dia) / (GESTIONES[k].anyos * 360), queda: h - P.dia, ir: 'hoja:peso' });
  return r.sort((a, b) => !!a.espera - !!b.espera || a.queda - b.queda);
}
