// Mide lo que suele hacer divertido un juego de ciudades. No mide la diversión: mide señales de que falta o sobra algo.
//   novedad      cosas que pasan o se abren por primera vez
//   miga         sucesos en los que ninguna respuesta es la mejor en todo
//   qué hacer    cosas a tu alcance ese mes (proyectos, técnicas, fiestas, terrenos, planes…)
//   meta cerca   un logro a menos de un tercio de camino
//   pulso        sustos y recuperaciones: apoyo o caja que caen y vuelven
// Uso: npm run diversion            (todas las maneras de jugar)      npm run diversion -- sucesos   (respuestas que sobran)
import { LOGROS } from '../src/simulacion/avance.js';
import { TECNICAS } from '../src/simulacion/ciencia.js';
import { FIESTAS, PROYECTOS } from '../src/simulacion/politica.js';
import { PLANES } from '../src/simulacion/politica.js';

const MALO = new Set(['corrupcion', 'malestar', 'crimen', 'abusos', 'riada', 'quema', 'tension']);
/** Efectos como lista de ganancias; lo que no se puede comparar cuenta como distinto. */
const valor = (e) => { const v = {}; for (const [k, x] of Object.entries(e)) if (k === 'lago') for (const [q, y] of Object.entries(x)) v[`lago_${q}`] = y; else if (typeof x === 'number') v[k] = MALO.has(k) ? -x : x; else v[`?${k}${JSON.stringify(x)}`] = NaN; return v; };
/** ¿La respuesta a pierde o empata en todo contra b? */
export function pierde(a, b) { const A = valor(a.e), B = valor(b.e); if ([...Object.values(A), ...Object.values(B)].some(Number.isNaN)) return false; let peor = false; for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) { const d = (A[k] ?? 0) - (B[k] ?? 0); if (d > 0) return false; if (d < 0) peor = true; } return peor; }
export const sobran = (f) => f.op.filter((a) => f.op.some((b) => a !== b && pierde(a, b)));

export class Medidor {
  constructor() { this.meses = []; this.vistas = new Set(); this.n = 0; this.miga = this.sosos = 0; this.ap = []; this.nuevo = 0; this.que = []; }
  nueva(id) { if (!id || this.vistas.has(id)) return; this.vistas.add(id); this.nuevo++; }
  suceso(f) { this.nueva(`s:${f.id}`); if (f.op.length > 1 && f.op.length - sobran(f).length > 1) this.miga++; else this.sosos++; this.dec = true; }
  mes(P) {
    for (const l of P.logros) this.nueva(`l:${l}`); for (const c of P.capitulos) this.nueva(`c:${c}`); for (const h of P.hechos) this.nueva(`h:${h}`); for (const h of P.fiestas) this.nueva(`f:${h}`); for (const h of P.ciencia.hechas) this.nueva(`t:${h}`); for (const e of P.empresas) this.nueva(`e:${e}`); for (const k in P.magnates) this.nueva(`m:${k}`); for (const k in P.sedes) this.nueva(`b:${k}`); for (const k in P.grandes.obras) this.nueva(`g:${k}${P.grandes.obras[k].hecho >= 1 ? '!' : ''}`);
    const hay = Object.keys(PROYECTOS).filter((k) => !P.hechos.includes(k) && !P.pega(k)).length + Object.keys(TECNICAS).filter((k) => !P.pegaTecnica(k)).length + Object.keys(FIESTAS).filter((k) => !P.pegaFiesta(k)).length + Object.keys(PLANES).filter((k) => !P.pegaPlan(k)).length;
    const cerca = LOGROS.some((l) => !P.logros.includes(l.id) && l.pob && P.pob / l.pob > 0.67);
    this.ap.push([P.confianza(), P.dinero]); this.meses.push({ m: P.luna(), a: P.anyo(), nuevo: this.nuevo, dec: !!this.dec, hay, cerca }); this.nuevo = 0; this.dec = false;
  }
  informe(modo) {
    const M = this.meses, trozos = []; for (let i = 0; i < M.length; i += 24) { const t = M.slice(i, i + 24); if (t.length > 11) trozos.push(t); } const p = (l, f) => l.reduce((s, x) => s + f(x), 0) / Math.max(1, l.length), N = (v, d = 0) => v.toFixed(d);
    let racha = 0, peor = [0, 0], muertos = 0; for (const x of M) { if (!x.nuevo && !x.dec) { racha++; muertos++; if (racha > peor[0]) peor = [racha, x.m]; } else racha = 0; }
    let sustos = 0, alto = 0, bajo = false; for (const [a] of this.ap) { if (!bajo) alto = Math.max(alto, a); if (!bajo && a < alto - 12) { bajo = true; alto = a; } else if (bajo && a > alto + 8) { sustos++; bajo = false; alto = a; } else if (bajo) alto = Math.min(alto, a); }
    const nota = (t) => { const n = Math.min(1, p(t, (x) => x.nuevo) / 0.6), d = Math.min(1, p(t, (x) => +x.dec) / 0.3), h = Math.min(1, p(t, (x) => +(x.hay > 0)) / 0.8), c = p(t, (x) => +x.cerca); return 100 * (n * 0.35 + d * 0.3 + h * 0.25 + c * 0.1); };
    return `# ${modo.padEnd(11)} nota ${N(nota(M))} · por cada dos años: ${trozos.map((t) => N(nota(t))).join(' ')}\n#   novedades al mes: ${trozos.map((t) => N(p(t, (x) => x.nuevo), 1)).join(' ')} · qué hacer: ${trozos.map((t) => N(p(t, (x) => x.hay), 1)).join(' ')}\n#   meses muertos ${muertos} de ${M.length}, la peor racha ${peor[0]} (acaba en el mes ${peor[1]}) · con miga ${this.miga} de ${this.miga + this.sosos} · recuperaciones ${sustos}`;
  }
}
