// Monta la ciudad a partir del plano: calles, solares y las ruinas de 1945.
import { Red } from '../../simulacion/red.js';

const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
/** Azar con semilla: la misma partida sale siempre igual. */
export const dado = (s) => { let r = s >>> 0 || 1; const f = () => { r = (Math.imul(r, 1664525) + 1013904223) >>> 0; let t = r ^ (r >>> 15); t = Math.imul(t, 0x2c1b3c6d); t ^= t >>> 12; return (t >>> 0) / 4294967296; }; f.lee = () => r; f.pon = (v) => { r = v >>> 0; }; return f; };

// Lo tocado que quedó cada barrio, de 0 a 1. Es una aproximación: el centro, mucho peor que las afueras.
const DANO = { Mitte: 0.78, Tiergarten: 0.82, Kreuzberg: 0.62, Friedrichshain: 0.64, Schöneberg: 0.52, Charlottenburg: 0.5, Wilmersdorf: 0.5, Moabit: 0.52, Wedding: 0.38, 'Prenzlauer Berg': 0.27, Neukölln: 0.28, Tempelhof: 0.3, Weißensee: 0.24, 'Alt-Treptow': 0.4 };

/** Las calles y los solares, sin nada de la partida. Se calcula una vez por mapa. */
export function plano(mapa) {
  const red = new Red({ limite: mapa.limite, mar: [], nuevo: [], cauce: mapa.agua, eje: [[0, 0], [1, 1]], hitos: {}, casco: [0, 0, 100] });
  mapa.nodos.forEach(([x, y, c], i) => { const n = { id: i + 1, x, y, tramos: [] }; if (c) n.c = c; red.nodos.set(i + 1, n); });
  mapa.tramos.forEach(([a, b, tipo, n], i) => {
    const id = i + 1, A = red.nodos.get(a + 1), B = red.nodos.get(b + 1), t = { id, a: a + 1, b: b + 1, tipo, nombre: mapa.nombres[n], largo: Math.hypot(A.x - B.x, A.y - B.y), flujo: [0, 0, 0], pie: 0, bus: 0, bici: 0, peatonal: 0 };
    red.tramos.set(id, t); A.tramos.push(id); B.tramos.push(id); t.puente = red.pisaCauce(A, B);
  });
  mapa.parcelas.forEach(([x, y, r, t, b, l, f], i) => Math.hypot(x - mapa.hitos.puerta[0], y - mapa.hitos.puerta[1]) > 46 && red.parcelas.set(i + 1, { id: i + 1, x, y, r, t: t + 1, b, l, fr: f, f: 0, s: ((i + 1) * 7919) % 1000 }));
  red.siguiente = 1e6; red.cambio = 1; red.indexar();
  return red;
}

/** Cómo está cada solar al empezar: k qué hay, d daño (0 entera, 1 tocada, 2 en ruinas, 3 solar limpio), e montones de escombro por quitar. */
export function arruinar(red, mapa, az) {
  const barrio = mapa.barrios.map(([n]) => DANO[n] ?? 0.45);
  for (const p of red.parcelas.values()) {
    const v = barrio[p.b] + 0.22 * Math.sin(p.x / 170 + 1.3) * Math.cos(p.y / 140) + (az() - 0.5) * 0.7; // las bombas cayeron por zonas, no al azar
    Object.assign(p, { k: 'altbau', d: v > 0.72 ? 2 : v > 0.36 ? 1 : 0, e: 0, m: 0, z: 0, obra: null, a: 1900 }); // m: orden pendiente (1 limpiar, 2 reparar)
    p.e = p.d === 2 ? 3 : p.d === 1 ? 1 : 0;
  }
}

export const campos = ['k', 'd', 'e', 'm', 'z', 'obra', 'a', 'pr'];
export { limitar };
