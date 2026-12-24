// Recados: cosas pequeñas que alguien pide mientras se espera a lo grande. Se pueden ignorar; caducan solas.
import { aviso, azar, casas, cuantas, estado, hay, hecho, letra, mejoradas, poblacion } from './partida.js';
import { EDIFICIOS as E } from './catalogo.js';
import { escala, redondo } from './economia.js';
const pide = (k, n, quien, t, d, p = 600) => ({ id: `${k}${n}`, k, quien, t, d, p, si: (P) => hay(P, k) && sitios(P, k) >= n, ini: (P) => cuantas(P, k), v: (P, r) => cuantas(P, k) - r.ini, n });
const sitios = (P, k) => { const e = E[k]; let n = 0; for (const p of P.L.solares.values()) if (p.t === e.t && P.calles.includes(p.calle) && !P.casas[p.id] && (!e.en || e.en.includes(p.b))) n++; return n; };
/** p: pesetas por unidad antes de aplicar la escala. meses: lo que esperan. */
export const RECADOS = [
  pide('fuente', 2, 'Las del cubo', 'Dos fuentes más', 'Beben, y lo celebran en silencio porque tienen la boca ocupada.', 500),
  pide('casa', 3, 'Una familia de once', 'Tres casas más en la villa', 'Han ocupado una. Las otras dos, por si vienen las visitas.', 700),
  pide('obrera', 3, 'El capataz de Concha', 'Tres casas para obreros', 'El capataz dice que ahora llegan tarde desde más cerca.', 500),
  pide('taberna', 1, 'Dos coros que no se hablan', 'Otra taberna', 'Cada coro tiene ya la suya. Cantan lo mismo.', 500),
  pide('lavadero', 1, 'Doña Casilda Lekue', 'Un lavadero más', 'La primera noticia ha sido sobre quién pidió el lavadero.', 600),
  pide('villa', 2, 'Una señora con sombrilla', 'Dos villas junto al mar', 'La sombrilla sigue sin estrenar.', 2400),
  pide('taller', 1, 'Un ingeniero sin mesa', 'Un taller donde meterse', 'Ha salido del taller a los tres días, negro y feliz.', 5200),
  pide('ensanche', 2, 'Un portero', 'Dos edificios en el Ensanche', 'El portero vigila los dos desde el del medio, que no existe.', 3800),
  { id: 'viejas', quien: 'Don Cosme, por carta', t: 'Cuatro fachadas con más pasado', d: 'Los turistas ya preguntan por la peste.', p: 260, n: 4, si: (P) => hay(P, 'viejo') && casas(P).filter(([, c]) => !c.viejo && c.q <= 0 && E[c.k].cabe).length > 5, ini: (P) => casas(P).filter(([, c]) => c.viejo).length, v: (P, r) => casas(P).filter(([, c]) => c.viejo).length - r.ini },
  { id: 'mejoras', quien: 'El gremio de carpinteros', t: 'Mejorar tres edificios', d: 'Los carpinteros brindan. Uno ha medido el vaso.', p: 1300, n: 3, si: (P) => hay(P, 'mejoras'), ini: (P) => mejoradas(P), v: (P, r) => mejoradas(P) - r.ini },
  { id: 'calle', quien: 'Un cartero nuevo', t: 'Abrir una calle, que se aburre', d: 'El cartero ya se ha perdido dos veces y está encantado.', p: 1500, n: 1, si: (P) => hay(P, 'calle') && P.L.calles.some((c) => !c.cose && P.barrios.includes(c.b) && !P.calles.includes(c.id) && (!c.nueva || hay(P, 'ensanche'))), ini: (P) => P.calles.length, v: (P, r) => P.calles.length - r.ini },
  { id: 'animo', quien: 'La banda municipal', t: 'Que el ánimo suba cinco puntos', d: 'La banda toca. La gente está contenta a pesar de todo.', p: 2600, uno: 1, n: 5, si: (P) => P.animo < 72 && P.enc > 4, ini: (P) => Math.round(P.animo), v: (P, r) => Math.max(0, Math.round(P.animo) - r.ini) },
  { id: 'salud', quien: 'El médico', t: 'Que la salud suba cinco puntos', d: 'El médico se ha tomado la tarde libre. Está preocupado.', p: 2600, uno: 1, n: 5, si: (P) => P.salud < 70 && P.enc > 5, ini: (P) => Math.round(P.salud), v: (P, r) => Math.max(0, Math.round(P.salud) - r.ini) },
  { id: 'gente', quien: 'El padrón', t: 'Cien vecinos más', d: 'El del padrón pide otra pluma y otro dedo.', p: 18, uno: 0, n: 100, si: (P) => P.enc > 4 && poblacion(P) > 200, ini: (P) => Math.round(poblacion(P)), v: (P, r) => Math.max(0, Math.round(poblacion(P)) - r.ini) },
  { id: 'embarque', quien: 'Un consignatario de Cardiff', t: 'Llenar diez barcos sin parar', d: 'Ha dicho «very good» y se ha mojado al decirlo.', p: 260, n: 10, si: (P) => P.enc > 6 && P.export > 9000, ini: (P) => P.barcosIdos, v: (P, r) => P.barcosIdos - r.ini },
  { id: 'capital', quien: 'El de la Bolsa', t: 'Subir la confianza cuatro puntos', d: 'Los que tenían el dinero en el colchón duermen ya más bajos.', p: 3600, uno: 1, n: 4, si: (P) => P.enc > 9 && P.inv.clima < 70, ini: (P) => Math.round(P.inv.clima), v: (P, r) => Math.max(0, Math.round(P.inv.clima) - r.ini) },
  { id: 'comarca', quien: 'Un alcalde de fuera', t: 'Empezar una obra en otra comarca', d: 'Le han puesto el nombre de Bilbao a una fuente. Mana poco, pero con cariño.', p: 7000, uno: 1, n: 1, si: (P) => hay(P, 'madrid'), ini: (P) => obrasFuera(P), v: (P, r) => obrasFuera(P) - r.ini },
];
const obrasFuera = (P) => Object.values(P.comarcas).reduce((t, c) => t + c.n + (c.q > 0 ? 1 : 0), 0);
export const recado = (P) => { const r = P.recado, d = r && RECADOS.find((q) => q.id === r.id); return d ? { ...d, va: Math.max(0, Math.min(d.n, d.v(P, r))), quedan: Math.max(0, Math.ceil((r.hasta - P.dia) / 30)), premio: r.premio } : null; };
export const soltarRecado = (P) => { P.recado = null; P.m.rec = P.dia; };
export function mesRecado(P) {
  const r = P.recado, d = r && RECADOS.find((q) => q.id === r.id);
  if (d) { if (d.v(P, r) >= d.n) { P.din += r.premio; P.animo = Math.min(100, P.animo + 1); aviso(P, `${d.t}: hecho. ${d.d} Entran ${letra(r.premio)} pesetas.`, 'bien'); hecho(P, `Recado cumplido para ${d.quien.toLowerCase()}`, 0); P.m.recados = (P.m.recados ?? 0) + 1; P.m.ultRec = d.id; soltarRecado(P); } else if (P.dia >= r.hasta) { aviso(P, `${d.quien}: «Déjelo, ya nos hemos acostumbrado».`); P.m.ultRec = d.id; soltarRecado(P); } return; }
  if (P.enc < 3 || P.dia - (P.m.rec ?? 0) < 60) return; const l = RECADOS.filter((q) => q.id !== P.m.ultRec && q.si(P)); if (!l.length) return; const q = l[Math.floor(azar(P) * l.length)]; P.recado = { id: q.id, dia: P.dia, hasta: P.dia + 360, ini: q.ini(P), premio: redondo(q.p * (q.uno ? 1 : q.n) * escala(P) ** 0.8) }; void estado;
}
