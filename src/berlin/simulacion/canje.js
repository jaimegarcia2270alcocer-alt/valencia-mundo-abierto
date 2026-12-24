// El canje: lo que una mitad tiene y la otra necesita. Hubo un acuerdo de verdad, firmado en Berlín en 1951, con una moneda que solo existía en los papeles; los lotes de aquí son inventados.
import { cuando } from './tiempo.js';
import { aplicar, aviso, noticia } from './partida.js';
import { valora } from './rival.js';

const lim = (v, a, b) => Math.max(a, Math.min(b, v));
export const FIRMA = cuando(1951, 9, 20);
/** e: [lo que nota el Oeste, lo que nota el Este]. a: desde cuándo. */
export const LOTES = [
  { id: 'briquetas', n: ['Tubos y vigas', 'Briquetas de lignito'], a: FIRMA, e: [{ mat: -10, car: 260 }, { mat: 14, car: -110 }], t: 'El carbón llega húmedo y las vigas llegan contadas. Las dos cosas se han pesado tres veces.' },
  { id: 'grano', n: ['Abono y recambios', 'Trigo y patatas'], a: FIRMA, e: [{ din: -4, com: 240 }, { prd: 0.7, com: -70, ani: 1 }], t: 'Las patatas cruzan la linde sin papeles. Los sacos, no.' },
  { id: 'telas', n: ['Café y medias', 'Telas y muebles'], a: FIRMA, e: [{ din: -4, bono: { bie: 0.04, dura: 14 } }, { ani: 3, bono: { bie: 0.05, dura: 14 }, pat: -1 }], t: 'Las telas del Este se venden en el Oeste con la etiqueta por dentro. Las medias del Oeste no se venden: aparecen.' },
  { id: 'maquinas', n: ['Tornos nuevos', 'Lentes y aparatos'], a: cuando(1954), e: [{ din: -5, prd: 0.8 }, { din: -4, prd: 1.4 }], t: 'Cada máquina trae un manual. Cada manual ha perdido una página en la aduana.' },
  { id: 'libros', n: ['Papel', 'Libros y partituras'], a: cuando(1955), e: [{ din: -2, ani: 2, lib: 1 }, { ani: 2, lib: 2 }], t: 'Bach no necesita visado. El violinista, sí.' },
  { id: 'gasolina', n: ['Acero en rollo', 'Gasolina y aceite'], a: cuando(1963), e: [{ mat: -14, din: 5, conf: 2 }, { mat: 20, prd: 0.6 }], t: 'La gasolina viene de Moscú y sale para el Oeste. Nadie se lo ha contado a Moscú con esas palabras.' },
  { id: 'basura', n: ['La basura, y dinero por quedársela', 'Un vertedero con vistas'], a: cuando(1974), e: [{ din: -6, ani: 2 }, { din: 10, ani: -3 }], t: 'Es la única mercancía del Oeste que entra sin que la registren.' },
];
export const lote = (id) => LOTES.find((q) => q.id === id);
const C = (P) => (P.canje ??= { fia: 40, n: 0, sig: 0, of: null, hist: [] });
export const canje = C;
export const fian = (v) => (v < 25 ? 'Se cuentan los dedos después de firmar.' : v < 50 ? 'Se firma con testigos y con lápiz.' : v < 75 ? 'Se firma y luego se toma café. El café es del Oeste.' : 'Ya ni pesan los sacos. Lo desmentirían los dos.');
/** Por qué no se comercia ahora, si no se puede. */
export const noCanje = (P) => (P.unida ? 'Ya no hay otro lado.' : P.mes < FIRMA ? 'Las dos monedas todavía no se hablan. En 1951 firmarán un acuerdo.' : P.ten > 78 ? 'Con esta tensión no cruza ni una patata.' : '');
export function cierra(P, regatea = false) {
  const q = C(P), o = q.of, no = noCanje(P); if (no) return no; if (!o) return 'No hay ningún lote sobre la mesa.'; const s = lote(o.id), l = P.lados[P.lado]; let x = 1;
  if (regatea) { if (o.reg) return 'Ya se ha regateado. Queda la cifra subrayada.'; o.reg = 1; if (P.az() * 100 > 28 + q.fia * 0.6) { q.of = null; q.fia = lim(q.fia - 5, 0, 100); q.sig = P.mes + 5; return 'Se han levantado de la mesa. Se han llevado el lápiz.'; } o.x = 1.35; aviso(P, 'bien', 'Aceptan tu cifra. Han suspirado para que conste.'); return ''; }
  x = o.x ?? 1; hace(P, s, x); if (l.k === P.lado) aviso(P, 'bien', s.t); return '';
}
function hace(P, s, x = 1) {
  const q = C(P), da = (e, z) => Object.fromEntries(Object.entries(e).map(([k, v]) => [k, typeof v === 'number' && v > 0 ? v * z : v])); aplicar(P, 0, da(s.e[0], P.lado ? 1 : x), 'El canje'); aplicar(P, 1, da(s.e[1], P.lado ? x : 1), 'El canje');
  for (const l of P.lados) l.pat = lim(l.pat - 0.6, 0, 100); P.des = lim(P.des + 1.6 * (1 - P.des / 115), 0, 100); P.ten = lim(P.ten - 1.2, 0, 100); q.n++; q.fia = lim(q.fia + 5, 0, 100); q.of = null; q.sig = P.mes + 6 + P.az() * 6; q.hist.unshift({ id: s.id, m: Math.floor(P.mes) }); q.hist.length = Math.min(q.hist.length, 6);
  if (q.n === 1 || q.n % 8 === 0) noticia(P, P.lado, `${s.n[0]} por ${s.n[1].toLowerCase()}. ${s.t}`, 'inventado', q.n === 1 ? 2 : 1, { titulo: q.n === 1 ? 'Primer canje con el otro lado' : 'Otro canje, y van ' + q.n });
}
export function deja(P) { const q = C(P); if (!q.of) return ''; q.of = null; q.fia = lim(q.fia - 2, 0, 100); q.sig = P.mes + 5; return ''; }
export function vivirCanje(P, dt) {
  const q = C(P); if (noCanje(P)) { q.of = null; return; } q.fia = lim(q.fia + ((25 + P.des * 0.5) - q.fia) * 0.01 * dt, 0, 100);
  if (q.of) { if (P.bots) { const s = lote(q.of.id), l = P.lados[P.lado]; if (valora(P, l, s.e[P.lado], P.semilla % 3) > -2) hace(P, s); else deja(P); } else if (P.mes > q.of.hasta) { q.of = null; q.fia = lim(q.fia - 3, 0, 100); q.sig = P.mes + 4; } return; }
  if (P.mes < q.sig) return; const S = LOTES.filter((s) => P.mes >= s.a && s.id !== q.hist[0]?.id); const s = S[Math.floor(P.az() * S.length)]; q.of = { id: s.id, hasta: P.mes + 5 }; if (!q.sono) { q.sono = 1; if (!P.bots) aviso(P, 'otro', 'El otro lado propone un canje. Está en su hoja, abajo, donde siempre.'); }
}
