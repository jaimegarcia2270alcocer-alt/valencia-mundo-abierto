// Traza las calles del plano de Berlín con las mismas reglas del juego, rellena las manzanas grandes con calles de barrio y reparte los solares.
// Uso: node tools/berlin-ciudad.mjs plano.json   → public/datos/berlin.json
import { readFileSync, writeFileSync } from 'node:fs';
import { dentroDe, Red } from '../src/simulacion/red.js';

const M = JSON.parse(readFileSync(process.argv[2])), S = M.sitios;
let sem = 1945; const azar = () => { sem = (sem * 1103515245 + 12345) % 2147483648; return sem / 2147483648; };
// nombres de 1945 que se saben con seguridad; el resto se queda con el de hoy
const ANTES = { 'Karl-Marx-Allee': 'Große Frankfurter Straße', 'Straße des 17. Juni': 'Charlottenburger Chaussee', 'Ernst-Reuter-Platz': 'Am Knie', 'Rudi-Dutschke-Straße': 'Kochstraße', 'Axel-Springer-Straße': 'Lindenstraße', 'Helmut-Kohl-Allee': 'Hofjägerallee', 'Ben-Gurion-Straße': 'Bellevuestraße', 'Otto-Braun-Straße': 'Neue Königstraße', 'Karl-Liebknecht-Straße': 'Kaiser-Wilhelm-Straße', 'Ellen-Epstein-Straße': 'Quitzowstraße', 'Erna-Samuel-Straße': 'Quitzowstraße', 'Michelangelostraße': 'Ostseestraße', 'Mollstraße': 'Landsberger Straße' };
const GRAN = ['Unter den Linden', 'Kurfürstendamm', 'Karl-Marx-Allee', 'Straße des 17. Juni', 'Frankfurter Allee', 'Bismarckstraße', 'Kaiserdamm', 'Tauentzienstraße'];

// monumentos: [x, y, largo, ancho, giro]. El sitio es el de verdad; el tamaño es del juego
const en = (k, a, b, g = 0, dx = 0, dy = 0) => [S[k][0] + dx, S[k][1] + dy, a, b, g];
const hitos = {
  puerta: en('puerta', 16, 44, 4, 12, 0), reichstag: en('reichstag', 54, 92, 0, -22, 16), victoria: en('victoria', 26, 26, 0, 0, -8), memorial: en('memorial', 40, 24, 20, 6, 8), schloss: en('schloss', 118, 34, -8, -6, 4), tempelhof: en('tempelhof', 190, 40, 40, 190, -20), schoneberg: en('schoneberg', 52, 40, 10, -26, 18),
  catedral: en('catedral', 36, 30, 28, -34, -14), palacio: en('palacio', 74, 52, 28, -46, -62), torre: en('torre', 40, 40, 0, 0, 0), ayuntamiento: en('ayuntamiento', 48, 42, 28, 6, -8), estacion: en('estacion', 130, 40, -32, 0, 30), opera: en('opera', 40, 24, 90, -40, -34), zoo: en('zoo', 40, 20, 25, 14, 20), kadewe: en('kadewe', 46, 40, 5, 0, -34), philharmonie: en('philharmonie', 40, 34, 20, -8, 14), anhalter: en('anhalter', 40, 26, 50, 0, -10),
};
const { puerta, victoria, schloss, ...firmes } = hitos; if (S.schloss[0] < M.limite[0]) delete hitos.schloss; else firmes.schloss = schloss; // la Puerta y la columna no cortan la calle
const mapa = { limite: M.limite, mar: [], nuevo: [], cauce: M.agua, eje: [[0, 0], [1, 1]], hitos: firmes, casco: [0, 0, 100], calles: [] };
const red = new Red(mapa); red.abierto = true; red.enBloque = true;
const parque = (x, y) => M.parques.some(([, l]) => l.some((a) => dentroDe(a[0], x, y)));
const barrioDe = (x, y) => { const i = M.barrios.findIndex(([, , l]) => l.some((a) => dentroDe(a[0], x, y))); if (i >= 0) return i; let m = 0, d = 1e9; M.barrios.forEach(([, , l], k) => { for (const a of l) for (let j = 0; j < a[0].length; j += 2) { const e = Math.hypot(a[0][j] - x, a[0][j + 1] - y); if (e < d) { d = e; m = k; } } }); return m; };
const F = M.frontera, aFrontera = (x, y) => { let m = 1e9; for (let i = 1; i < F.length; i++) { const [a, b] = F[i - 1], [c, d] = F[i], dx = c - a, dy = d - b, u = Math.max(0, Math.min(1, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy))); m = Math.min(m, Math.hypot(a + dx * u - x, b + dy * u - y)); } return m; };
const esEste = (x, y) => M.este.some((a) => dentroDe(a[0], x, y));

// ---- calles principales ----
let no = 0;
const traza = (a, b, tipo, n) => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.ceil(L / 850); let mal = 0;
  for (let i = 0; i < k; i++) { const p = [a[0] + ((b[0] - a[0]) * i) / k, a[1] + ((b[1] - a[1]) * i) / k], q = [a[0] + ((b[0] - a[0]) * (i + 1)) / k, a[1] + ((b[1] - a[1]) * (i + 1)) / k], r = red.construir(...p, ...q, tipo, n); if (!r.ok) mal++; }
  if (mal) no++; return !mal;
};
const orden = (c) => (GRAN.includes(c.n) ? 0 : c.t === 2 ? 1 : 2);
for (const c of [...M.calles].sort((a, b) => orden(a) - orden(b))) for (let i = 1; i < c.p.length; i++) traza(c.p[i - 1], c.p[i], GRAN.includes(c.n) ? 3 : c.t === 2 ? 2 : 1, ANTES[c.n] ?? c.n);
console.log('principales', red.tramos.size, 'tramos; no caben', no);

// ---- calles de barrio: en los huecos grandes, siguiendo la dirección de la calle más cercana ----
const SAN = ['Acker', 'Adalbert', 'Arndt', 'Bergmann', 'Boxhagener', 'Bremer', 'Choriner', 'Dieffenbach', 'Eisenacher', 'Falckenstein', 'Graefe', 'Gryphius', 'Huf', 'Husemann', 'Jagow', 'Kastanien', 'Kollwitz', 'Krefelder', 'Lausitzer', 'Lübecker', 'Mainzer', 'Mommsen', 'Mulack', 'Naunyn', 'Niebuhr', 'Pestalozzi', 'Pücklers', 'Rykes', 'Schreiner', 'Simon-Dach', 'Sorauer', 'Sredzki', 'Steinmetz', 'Stendaler', 'Tieck', 'Triest', 'Utrechter', 'Waldemar', 'Weser', 'Wiener', 'Winterfeldt', 'Wrangel', 'Zions', 'Zeughof'];
const libre = (x, y, m) => { const t = red.tramos; for (const q of t.values()) { const p = red.proyectar(q, x, y); if (p.d < m) return false; } return true; };
let locales = 0;
for (let vuelta = 0; vuelta < 3; vuelta++) for (let y = M.limite[1] + 70; y < M.limite[3] - 60; y += 46) for (let x = M.limite[0] + 70; x < M.limite[2] - 60; x += 46) {
  if (red.que(x, y) || parque(x, y) || !libre(x, y, vuelta ? 68 : 82)) continue;
  const r = red.rumbos({ x, y })[0] + (vuelta === 1 ? Math.PI / 2 : 0), nombre = `${SAN[locales % SAN.length]}${locales >= SAN.length ? 'er Weg' : 'straße'}`.replace('ererer', 'erer').replace('erer Weg', 'er Weg').replace('erstraße', 'er Straße');
  const va = (s) => { let d = 0, hit = null; for (; d < 330; d += 6) { const X = x + Math.cos(r) * d * s, Y = y + Math.sin(r) * d * s, q = red.que(X, Y); if (X < M.limite[0] + 24 || X > M.limite[2] - 24 || Y < M.limite[1] + 24 || Y > M.limite[3] - 24 || q || parque(X, Y)) { d -= 26; break; } for (const t of red.tramos.values()) { const p = red.proyectar(t, X, Y); if (p.d < 7) { hit = p; break; } } if (hit) break; } return hit ? [hit.x, hit.y] : [x + Math.cos(r) * d * s, y + Math.sin(r) * d * s]; };
  const a = va(-1), b = va(1); if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 90) continue;
  if (red.construir(...a, ...b, 1, nombre).ok) locales++;
}
red.enBloque = false; for (const t of [...red.tramos.values()]) if (t.largo < 6) console.log('tramo muy corto', t.nombre, t.largo);
red.repasar([...red.tramos.values()], false);
for (const p of [...red.parcelas.values()]) if (p.f || parque(p.x, p.y) || M.parques.some(([, l]) => l.some((a) => [[-10, -10], [10, -10], [10, 10], [-10, 10]].some(([u, v]) => dentroDe(a[0], p.x + u, p.y + v))))) red.parcelas.delete(p.id);

// ---- cruces grandes con semáforo ----
for (const n of red.nodos.values()) { const l = n.tramos.map((t) => red.tramos.get(t)); if (Math.hypot(n.x - S.victoria[0], n.y - S.victoria[1]) < 40 && l.length > 2) { n.c = 2; hitos.victoria[0] = n.x; hitos.victoria[1] = n.y; } else if (l.length > 3 && l.some((t) => t.tipo > 1)) n.c = 1; }

const nn = [...red.nodos.values()], tt = [...red.tramos.values()], pp = [...red.parcelas.values()], iN = new Map(nn.map((n, i) => [n.id, i])), iT = new Map(tt.map((t, i) => [t.id, i])), nombres = [...new Set(tt.map((t) => t.nombre))];
const cuantos = {};
const sal = {
  limite: M.limite, escala: M.escala, agua: M.agua, parques: M.parques.map(([n, a]) => [n, a]), frontera: F, este: M.este, hitos, sitios: S, barrios: M.barrios.map(([n, l, a]) => [n, l, a.map((q) => q[0])]), nombres,
  nodos: nn.map((n) => [Math.round(n.x * 10) / 10, Math.round(n.y * 10) / 10, n.c ?? 0]), tramos: tt.map((t) => [iN.get(t.a), iN.get(t.b), t.tipo, nombres.indexOf(t.nombre)]),
  parcelas: pp.map((p) => { const b = barrioDe(p.x, p.y), l = esEste(p.x, p.y) ? 1 : 0; cuantos[M.barrios[b][0]] = (cuantos[M.barrios[b][0]] ?? 0) + 1; return [Math.round(p.x * 10) / 10, Math.round(p.y * 10) / 10, Math.round(p.r * 1000) / 1000, iT.get(p.t), b, l, Math.min(999, Math.round(aFrontera(p.x, p.y)))]; }),
};
writeFileSync(new URL('../public/datos/berlin.json', import.meta.url), JSON.stringify(sal));
console.log(nn.length, 'cruces', tt.length, 'tramos', locales, 'calles de barrio', pp.length, 'solares; este', sal.parcelas.filter((p) => p[5]).length, cuantos, `${Math.round(JSON.stringify(sal).length / 1024)} KB`);
