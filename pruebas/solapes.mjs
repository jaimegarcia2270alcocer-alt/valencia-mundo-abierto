// Busca cosas puestas encima de otras: edificios sobre calles, vías, agua u otros edificios. Uso: node pruebas/solapes.mjs partida.txt…
import { readFileSync } from 'node:fs';
import { Partida } from '../src/simulacion/partida.js';
import { ANCHO_VIA, curva, VIAS } from '../src/simulacion/vias.js';
import { FONDO, FONDO_HUERTA, FRENTE, TIPOS } from '../src/simulacion/red.js';

const mapa = JSON.parse(readFileSync(new URL('../public/datos/valencia.json', import.meta.url)));
const esquinas = (p, menos) => { const c = Math.cos(p.r), s = Math.sin(p.r), a = FRENTE / 2 - menos, b = (p.f ? FONDO_HUERTA : FONDO) / 2 - menos; return [[-a, -b], [a, -b], [a, b], [-a, b]].map(([u, v]) => [p.x + u * c - v * s, p.y + u * s + v * c]); };
const separados = (A, B) => [A, B].some((Q) => Q.some((q, i) => { const n = Q[(i + 1) % Q.length], x = n[1] - q[1], y = q[0] - n[0], pr = (R) => R.map(([a, b]) => a * x + b * y); const a = pr(A), b = pr(B); return Math.max(...a) <= Math.min(...b) || Math.max(...b) <= Math.min(...a); }));
const cinta = (a, b, m) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = (-(b[1] - a[1]) / L) * m, y = ((b[0] - a[0]) / L) * m; return [[a[0] - x, a[1] - y], [b[0] - x, b[1] - y], [b[0] + x, b[1] + y], [a[0] + x, a[1] + y]]; };
export function solapes(P) {
  const { red } = P, l = [], casas = [...red.parcelas.values()].filter((p) => p.n && p.z !== 4).map((p) => ({ p, q: esquinas(p, 0.9) }));
  const tiras = [...red.tramos.values()].flatMap((t) => { const a = red.nodos.get(t.a), b = red.nodos.get(t.b), en = (s) => [a.x + ((b.x - a.x) * s) / t.largo, a.y + ((b.y - a.y) * s) / t.largo]; return (t.huella ?? [[0, t.largo]]).map(([u, v]) => ['calle', cinta(en(u), en(v), TIPOS[t.tipo].medio), `${t.id} tipo ${t.tipo}${t.alto ? ' alta' : ''}`]); });
  for (const [k, v] of Object.entries(VIAS)) if (P.hechos.includes(k)) { const c = curva(v); for (let i = 1; i < c.length; i++) tiras.push(['vía', cinta(c[i - 1], c[i], ANCHO_VIA / 2), k]); }
  casas.forEach(({ p, q }, i) => {
    for (const [que, t, id] of tiras) if (!separados(q, t)) l.push(`parcela ${p.id} (z${p.z} ${p.sv ?? ''}) sobre ${que} ${id}`);
    for (const o of casas.slice(i + 1)) if (Math.hypot(o.p.x - p.x, o.p.y - p.y) < 40 && !separados(q, o.q)) l.push(`parcela ${p.id} sobre parcela ${o.p.id}`);
    const s = red.base[red.celda(p.x, p.y)]; if (s) l.push(`parcela ${p.id} sobre suelo ${s}`);
  });
  return { l, casas: casas.length };
}
if (process.argv[1]?.endsWith('solapes.mjs')) for (const f of process.argv.slice(2)) { const P = Partida.cargar(mapa, readFileSync(f, 'utf8')), r = solapes(P), tipos = {}; for (const x of r.l) { const k = x.replace(/\d+/g, '#'); (tipos[k] ??= []).push(x); } console.log(f.split('/').pop(), r.casas, 'edificios,', r.l.length, 'solapes'); for (const [k, v] of Object.entries(tipos).sort((a, b) => b[1].length - a[1].length).slice(0, 8)) console.log('  ', v.length, k, '·', v[0]); }
