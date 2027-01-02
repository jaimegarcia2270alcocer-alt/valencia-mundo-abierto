// El plano de Berlín y las calles que se van abriendo. El plano está en papel desde el primer día; en el suelo solo existe lo que se abre.
import { Red } from '../../simulacion/red.js';

const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
/** Azar con semilla: la misma partida sale siempre igual. */
export const dado = (s) => { let r = s >>> 0 || 1; const f = () => { r = (Math.imul(r, 1664525) + 1013904223) >>> 0; let t = r ^ (r >>> 15); t = Math.imul(t, 0x2c1b3c6d); t ^= t >>> 12; return (t >>> 0) / 4294967296; }; f.lee = () => r; f.pon = (v) => { r = v >>> 0; }; return f; };

const nueva = (mapa) => new Red({ limite: mapa.limite, mar: [], nuevo: [], cauce: mapa.agua, eje: [[0, 0], [1, 1]], hitos: {}, casco: [0, 0, 100] });
const HECHOS = new WeakMap();
/** El catastro: todas las calles y todos los solares que caben. No se guarda ni se toca; se calcula una vez por mapa. */
export function plano(mapa) {
  if (HECHOS.has(mapa)) return HECHOS.get(mapa);
  const red = nueva(mapa); red.deTramo = new Map();
  mapa.nodos.forEach(([x, y, c], i) => { const n = { id: i + 1, x, y, tramos: [] }; if (c) n.c = c; red.nodos.set(i + 1, n); });
  mapa.tramos.forEach(([a, b, tipo, n], i) => {
    const id = i + 1, A = red.nodos.get(a + 1), B = red.nodos.get(b + 1), t = { id, a: a + 1, b: b + 1, tipo, nombre: mapa.nombres[n], largo: Math.hypot(A.x - B.x, A.y - B.y), flujo: [0, 0, 0], pie: 0, bus: 0, bici: 0, peatonal: 0 };
    red.tramos.set(id, t); A.tramos.push(id); B.tramos.push(id); t.puente = red.pisaCauce(A, B); red.deTramo.set(id, []);
  });
  mapa.parcelas.forEach(([x, y, r, t, b, l, f], i) => { if (Math.hypot(x - mapa.hitos.puerta[0], y - mapa.hitos.puerta[1]) <= 46) return; const p = { id: i + 1, x, y, r, t: t + 1, b, l, fr: f, f: 0, s: ((i + 1) * 7919) % 1000 }; red.parcelas.set(i + 1, p); red.deTramo.get(t + 1).push(p); });
  const pares = [...red.parcelas.values()]; // de qué mitad es cada calle: la de la mayoría de sus solares o, si no tiene, la del solar más cercano
  for (const t of red.tramos.values()) { const s = red.deTramo.get(t.id); if (s.length) t.l = s.reduce((n, p) => n + p.l, 0) * 2 >= s.length ? 1 : 0; else { const A = red.nodos.get(t.a), B = red.nodos.get(t.b), x = (A.x + B.x) / 2, y = (A.y + B.y) / 2; let m = 1e9; for (const p of pares) { const d = (p.x - x) ** 2 + (p.y - y) ** 2; if (d < m) { m = d; t.l = p.l; } } } }
  HECHOS.set(mapa, red); return red;
}
/** La ciudad del primer día: ni una calle. */
export function vacia(mapa) { const red = nueva(mapa); red.indexar(); return red; }

/** Lleva una calle del plano al suelo, con sus cruces y sus solares limpios. */
export function abrir(red, mapa, id, sinIndice) {
  const Z = plano(mapa), z = Z.tramos.get(id); if (!z || red.tramos.has(id)) return false; const t = { ...z, flujo: [0, 0, 0] };
  for (const k of [z.a, z.b]) { if (!red.nodos.has(k)) { const { x, y, c } = Z.nodos.get(k), n = { id: k, x, y, tramos: [] }; if (c) n.c = c; red.nodos.set(k, n); } red.nodos.get(k).tramos.push(id); }
  red.tramos.set(id, t); for (const p of Z.deTramo.get(id)) red.parcelas.set(p.id, { ...p, k: '', d: 3, e: 0, m: 0, z: 0, obra: null, a: 0 });
  red.cambio++; red.siguiente = Math.max(1e6, red.siguiente); if (!sinIndice) red.indexar(); return true;
}
export { limitar };
