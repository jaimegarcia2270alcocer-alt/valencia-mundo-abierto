// Cómo se circula en una rotonda: por la derecha, en sentido contrario al reloj y cediendo a quien ya está dentro.
// Un coche en el anillo ya pertenece a la calle por la que va a salir. c.g dice qué arco le queda: nudo, radio, ángulo de salida y metros de esa calle donde sale.
const T2 = Math.PI * 2, mod = (a) => ((a % T2) + T2) % T2;
const es = (n) => n?.c === 2 && n.tramos.length > 2 && !n.nivel;
/** Radio por el que se circula; en las de dos carriles, cada cual por el suyo. */
export function radio(red, n, c) { const i = red.isla(n), r = red.radioRotonda(n); return i + (r - i) * ((n.e ?? 9) > 9 ? (c?.n % 2 ? 0.3 : 0.74) : 0.52); }
const hondo = (R, l) => Math.sqrt(Math.max(1, R * R - l * l));

/** Metros de la calle donde empieza (fin = false) o acaba (fin = true) lo que no es rotonda. */
export function linea(red, t, s, l, fin) {
  const n = red.nodos.get(s > 0 === fin ? t.b : t.a); if (!es(n) || t.alto) return fin ? t.largo : 0;
  const D = Math.min(t.largo - 1, hondo(radio(red, n), l)); return fin ? t.largo - D : D;
}
/** Ángulo del anillo donde la calle lo toca; l, metros a la derecha de quien circula. */
function angulo(red, n, t, sale, l, R) {
  const o = red.nodos.get(t.a === n.id ? t.b : t.a), ux = (o.x - n.x) / t.largo, uy = (o.y - n.y) / t.largo, D = hondo(R, l), k = sale ? 1 : -1; // quien llega trae la derecha al otro lado
  return Math.atan2(uy * D - ux * l * k, ux * D + uy * l * k);
}
/** Mete el coche en el anillo camino de otra calle. Devuelve sus metros en ella (negativos: lo que le queda de vuelta), o 0 si no se puede. */
export function entra(red, c, n, t, s, l, t2, s2, l2) {
  if (!es(n) || t2.alto || t.alto) return 0;
  const R = radio(red, n, c), a0 = angulo(red, n, t, false, l, R), a1 = angulo(red, n, t2, true, l2, R), d1 = Math.min(t2.largo - 1, hondo(R, l2)); let g = mod(a1 - a0); if (g > T2 - 0.25) g = 0.01;
  c.g = { n: n.id, R, a1, d1, t: t2.id }; return d1 - g * R || -0.01;
}
/** Sitio y rumbo dentro del anillo, respecto al centro; o null si ya ha salido. */
export function dentro(c, t) { const g = c.g; if (!g || g.t !== t.id || c.d >= g.d1) return null; const a = g.a1 - (g.d1 - c.d) / g.R; return [Math.cos(a) * g.R, Math.sin(a) * g.R, a + Math.PI / 2]; }
const donde = (c) => c.g.a1 - (c.g.d1 - c.d) / c.g.R;
/** Si se puede entrar: nadie viene por la izquierda a menos de un cuarto de vuelta. */
export function libre(red, anillos, n, t, s, l) {
  const q = anillos.get(n.id); if (!q?.length) return true; const R = radio(red, n), a = angulo(red, n, t, false, l, R), ve = Math.min(1.5, 11 / R);
  return !q.some((c) => c.g && c.d < c.g.d1 && (mod(a - donde(c)) < ve || mod(donde(c) - a) < 4.5 / R));
}
/** Metros hasta el de delante en el mismo anillo. */
export function hueco(anillos, c) { let d = Infinity; const a = donde(c); for (const o of anillos.get(c.g.n) ?? []) if (o !== c && o.g && Math.abs(o.g.R - c.g.R) < 1.5) { const g = mod(donde(o) - a); if (g > 0.001 && g < 1.8) d = Math.min(d, g * c.g.R); } return d; }
