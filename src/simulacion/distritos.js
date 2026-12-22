// Distritos: trozos de ciudad que dibuja el jugador, cada uno con sus normas. Se pintan por cuadros de 90 metros.
import { ZONA } from './red.js';
export const CUADRO = 90, MAX_DISTRITOS = 8;
export const COLOR_DISTRITO = ['#e0a02c', '#3f8fd0', '#c0452c', '#6fae3c', '#8b5fb0', '#2fa79a', '#d86f9a', '#8f8a78'];
// pega: por qué no gusta a todos. Cada nivel es [nombre, qué hace].
export const NORMAS_DISTRITO = {
  altura: { nombre: 'Altura', niveles: [['Sin límite', 'Manda la densidad que pintes.'], ['Hasta cinco plantas', 'No salen bloques altos.'], ['Casas bajas', 'Barrio de pueblo. Cabe menos gente.']] },
  humos: { nombre: 'Industria', niveles: [['Normal', 'Como en el resto.'], ['Filtros', 'Mucho menos humo. Producen un 10 % menos.'], ['Sin talleres nuevos', 'Los que hay se quedan, con filtros.']] },
  calma: { nombre: 'Tráfico', niveles: [['Normal', 'Como en el resto.'], ['A 30 por hora', 'Menos ruido. Los coches que van de paso buscan otra calle.'], ['Solo vecinos', 'Silencio y paseos. Las calles de alrededor se cargan.']] },
  ocio: { nombre: 'Noche', niveles: [['Normal', 'Como en el resto.'], ['Bares hasta tarde', 'Las tiendas ganan un 25 % más. Los vecinos duermen peor.'], ['Silencio a las diez', 'Se duerme mejor. Las tiendas ganan un 10 % menos.']] },
  alquiler: { nombre: 'Alquiler', niveles: [['Libre', 'Como en el resto.'], ['Con tope', 'Los vecinos viven más tranquilos. Se construye un 35 % más despacio y recaudas algo menos.']] },
  impuesto: { nombre: 'Impuestos del barrio', niveles: [['Los de siempre', 'Como en el resto.'], ['Rebaja', 'Un 30 % menos. El barrio se anima.'], ['Recargo', 'Un 30 % más. A nadie le gusta.']] },
};
const NOMBRES = ['Patraix', 'El Raval', 'La Creu', 'Els Tarongers', 'La Fàbrica', "L'Horta", 'El Molí', 'La Séquia'];
export const cuadro = (x, y) => `${Math.floor(x / CUADRO)},${Math.floor(y / CUADRO)}`;

export function nuevoDistrito(P) {
  if (P.distritos.length >= MAX_DISTRITOS) return null;
  const id = Math.max(0, ...P.distritos.map((d) => d.id)) + 1, D = { id, nombre: NOMBRES.find((n) => !P.distritos.some((d) => d.nombre === n)) ?? `Distrito ${id}`, color: COLOR_DISTRITO.find((c) => !P.distritos.some((d) => d.color === c)), n: Object.fromEntries(Object.keys(NORMAS_DISTRITO).map((k) => [k, 0])) };
  P.distritos.push(D); return D;
}
export function pintar(P, id, x, y) { const k = cuadro(x, y); if (id) { if (P.cuadros[k] === id) return false; P.cuadros[k] = id; } else { if (!P.cuadros[k]) return false; delete P.cuadros[k]; } return true; }
export function borrarDistrito(P, id) { P.distritos = P.distritos.filter((d) => d.id !== id); for (const k in P.cuadros) if (P.cuadros[k] === id) delete P.cuadros[k]; }

/** Apunta en cada parcela y en cada calle las normas de su distrito. */
export function repartirNormas(P) {
  const { red } = P, por = new Map(P.distritos.map((d) => [d.id, d.n])), hay = P.distritos.length > 0;
  for (const p of red.parcelas.values()) p.dn = hay ? por.get(P.cuadros[cuadro(p.x, p.y)]) : undefined;
  for (const t of red.tramos.values()) { const a = red.nodos.get(t.a), b = red.nodos.get(t.b); t.calma = (hay && por.get(P.cuadros[cuadro((a.x + b.x) / 2, (a.y + b.y) / 2)])?.calma) || 0; }
}
/** Hasta qué altura deja construir el distrito. */
export const topeAltura = (p) => (p.dn ? 3 - p.dn.altura : 3);

export function resumen(P, id) {
  const r = { pob: 0, puestos: 0, calidad: 0, casas: 0, cuadros: Object.values(P.cuadros).filter((v) => v === id).length };
  for (const p of P.red.parcelas.values()) if (p.n && P.cuadros[cuadro(p.x, p.y)] === id) { if (p.z === ZONA.VIVIENDA) { r.pob += p.o; r.calidad += p.q * p.o; r.casas++; } else if (p.z !== ZONA.HUERTA) r.puestos += p.o; }
  r.calidad = r.pob ? r.calidad / r.pob : 0; return r;
}
/** Vigilar normas cuesta dinero: inspectores, señales y papeles. */
export const costeDistritos = (P) => P.distritos.reduce((s, d) => s + Object.values(d.n).filter(Boolean).length * 5, 0) * (1 + P.pob / 12000);
