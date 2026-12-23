// Fábricas, comercios y oficinas de los 80, de los 2000 y del siglo que viene. Las de los 60 están en edificios.js.
import { APRIETA, alDia, antena, aparca, azar, BLANCO, caj, camion, claraboyas, clima, entrada, epoca, lin, mezcla, peto, placas, porton, rotulo, seto, tanque, techoVerde, tubo, viga } from './enseres.js';
import { RAMOS } from '../simulacion/industria.js';

const ROTULO = { mueble: 'MOBLES', seda: 'SEDA', conserva: 'CONSERVES', azulejo: 'TAULELLS', maquina: 'MAQUINES' };
const TONO = { mueble: '#b0703a', seda: '#a8406a', conserva: '#3f8f5a', azulejo: '#1b5f9a', maquina: '#d9782c' };
const V = -18, F = 13;

/** Taller de los 60: naves de ladrillo a dos aguas, con óculo, portón de madera y ventiladores. */
export function tallerViejo(o, p) { o.k = APRIETA;
  const R = RAMOS[p.c ?? 0].id, n = p.n === 1 ? 1 : 2, h = p.n === 3 ? 8 : 5.4, a = 17 / n, v1 = p.n === 1 ? 0 : 4, muro = ['#c08a5e', '#d8c39a', '#b9754f', '#cfa67a'][p.s % 4];
  for (let i = 0; i < n; i++) { const u0 = -F + i * a, u1 = u0 + a, m = (u0 + u1) / 2, s = o.por('liso'), q = (u, v, z) => [...o.en(u, v), z], t = h + a * 0.26; o.caja(u0, V + 1, u1, v1, 0, h, muro, 'ladrillo', null); s.tinte(['#b5653f', '#a55a38', '#8f8778'][p.s % 3]); s.cuadro(q(u0 - 0.2, V + 0.7, h), q(m, V + 0.7, t), q(m, v1 + 0.3, t), q(u0 - 0.2, v1 + 0.3, h), [...o.n(-0.45, 0).slice(0, 2), 0.9]); s.cuadro(q(m, V + 0.7, t), q(u1 + 0.2, V + 0.7, h), q(u1 + 0.2, v1 + 0.3, h), q(m, v1 + 0.3, t), [...o.n(0.45, 0).slice(0, 2), 0.9]); s.tinte(muro); for (const [v, d] of [[V + 1, -1], [v1, 1]]) for (const w of [q(u0, v, h), q(u1, v, h), q(m, v, t)]) s.vertice(...w, o.n(0, d));
    for (const d of [-1, 1]) lin(o, '#e9dfc6', 0.3, [m + d * a / 2, V + 0.9, h], [m, V + 0.9, t]); caj(o, m - 0.8, V + 0.88, m + 0.8, V + 1, h + 0.5, h + 1.7, '#3f5661', '#e9dfc6'); porton(o, m, V + 0.95, 3, 3.6, ['#4f7a6a', '#7a4a2b', '#2f4f6f'][p.s % 3]); for (const d of [-1, 1]) { const x = m + d * a * 0.33; caj(o, x - 0.8, V + 0.84, x + 0.8, V + 1, 1.6, 4, '#e9dfc6'); caj(o, x - 0.62, V + 0.76, x + 0.62, V + 0.9, 1.8, 3.8, '#3f5661'); } for (let v = V + 5; v < v1 - 2; v += 6) { tubo(o, m, v, 0.45, t - 0.5, t + 0.7, '#8b9499', 0.45, 8, null, 'fino'); tubo(o, m, v, 0.7, t + 0.7, t + 1.1, '#6f7a80', 0.2, 8, '#6f7a80', 'fino'); } }
  if (n === 1) { rotulo(o, ROTULO[R], -F + 8.5, V + 0.9, h - 0.9, 0.7, '#f7f1e3', TONO[R]); } else rotulo(o, ROTULO[R], -F + 8.5, V + 0.9, h - 0.95, 0.75, '#f7f1e3', TONO[R]);
  o.caja(-F, v1, -F + 6, v1 + 4.4, 0, 3.2, '#e6d3a8', 'bajos', '#a55a38'); tubo(o, -F + 9, v1 + 2, 1.1, 0, 3, '#8b9499', 1.1, 12, '#6f7a80'); o.k = 1;
}

/** Nave de un polígono: de hormigón en los 80, de chapa y cristal en los 2000, y con paredes verdes después. */
export function nave(o, p) {
  const R = RAMOS[p.c ?? 0].id, c = TONO[R], e = epoca(p), g = p.s % 3, h = 6 + p.n * 1.6 + (g === 1 ? 1 : 0), fondo = p.n === 1 ? 2 : p.n === 2 ? 7 : 11, v0 = V + 5.4;
  o.suelo(-F, V, F, 18, 0.14, e === 1 ? '#a9a294' : '#8f8d86');
  if (e === 1) { // paneles de hormigón, franja de color y oficina pegada delante
    const m = g === 2 ? 5 : -5; o.caja(-12.6, v0, 12.6, fondo, 0, h, '#cdc7b8', 'liso', null); for (let u = -12.6; u <= 12.6; u += 3.6) caj(o, u - 0.1, v0 - 0.12, u + 0.1, v0, 0, h, '#aaa494'); o.caja(-12.8, v0 - 0.2, 12.8, fondo + 0.2, h - 1.7, h - 0.5, c, 'liso', null);
    if (g === 0) for (let i = 0; i < 3; i++) o.tejado(-12.6 + i * 8.4, v0, -4.2 + i * 8.4, fondo, h, 1.9, '#8fa0a0', 0.1); else { o.caja(-12.7, v0 - 0.1, 12.7, fondo + 0.1, h, h + 0.5, '#8fa0a0', 'liso', '#8fa0a0'); claraboyas(o, -11, v0 + 2, 11, fondo - 2, h + 0.5, 5); }
    o.caja(m - 5, V + 1.6, m + 5, v0, 0, 6.6, '#e2dccb', 'moderna', '#a99f8f'); peto(o, m - 5, V + 1.6, m + 5, v0, 6.6, c, 0.7); rotulo(o, ROTULO[R], m, V + 1.55, 6.65, 0.62, '#ffffff'); entrada(o, m + 2.6, V + 1.6, 2, 2.3, { marquesina: null, escalones: 0 });
    for (const u of g === 2 ? [-10, -5.4] : [5.4, 10]) porton(o, u - 0.8, v0 - 0.1, 3.4, 4, '#7f8a8e'); camion(o, g === 2 ? -7.6 : 7.4, V + 3.4, 1, c, '#e6e6e0', 4.2);
    if (p.n > 1) { tubo(o, 10, 10 + (p.n === 3 ? 3.4 : 0), 0.7, 0, p.n === 3 ? 24 : 17, '#b9c0c2', 0.6, 12, '#2b2f31'); for (const z of [0.35, 0.7, 0.96]) tubo(o, 10, 10 + (p.n === 3 ? 3.4 : 0), 0.78, z * (p.n === 3 ? 24 : 17) - 0.5, z * (p.n === 3 ? 24 : 17), '#c0341d', 0.78, 12, null); tanque(o, 4, 14.4, 1.7, 5, '#dfe5e4', { banda: c }); tanque(o, -1, 14.4, 1.7, 5, '#dfe5e4', { banda: c }); }
    for (let i = 0; i < 5; i++) caj(o, -11.6 + (i % 3) * 2.4, fondo + 2 + Math.floor(i / 3) * 2, -9.8 + (i % 3) * 2.4, fondo + 3.4 + Math.floor(i / 3) * 2, 0.1, 0.9 + azar(i + p.s), mezcla(c, '#c9b48f', 0.5)); return;
  }
  const claro = e === 2 ? ['#dfe3e4', '#c3cbce', '#eceae2'][g] : '#f1f1ea', w = e === 2 ? '#5f8fa3' : '#8fc0c4';
  o.caja(-12.6, v0, 12.6, fondo + 3, 0, h + 1, claro, 'liso', '#cfd8da'); for (let u = -12; u < 12.6; u += 1.2) caj(o, u, v0 - 0.08, u + 0.12, v0, 4.6, h + 1, mezcla(claro, '#8b9499', 0.35));
  const lado = g === 1 ? 1 : -1, a = lado < 0 ? -12.9 : 4.6, b = lado < 0 ? -4.6 : 12.9; // esquina de cristal con las oficinas
  o.caja(a, V + 2.4, b, v0 + 2, 0, h + 2.2, w, 'oficina', claro); o.caja(a - 0.2, V + 2.1, b + 0.2, v0 + 2, h + 2.2, h + 2.8, e === 2 ? c : BLANCO, 'liso', '#dfe5e4'); for (const u of [a - 0.2, b - 0.1]) o.caja(u, V + 2.1, u + 0.3, V + 2.5, 0, h + 2.4, e === 2 ? c : BLANCO, 'liso', null); entrada(o, (a + b) / 2, V + 2.35, 2.6, 2.5, { marquesina: e === 2 ? c : BLANCO, escalones: 0, sale: 1.2 }); rotulo(o, ROTULO[R], (a + b) / 2, V + 2.1, h + 2.85, 1, c);
  for (let i = 0; i < 4; i++) { const u = lado < 0 ? -2.4 + i * 4 : -10.8 + i * 4; if (Math.abs(u) > 11.6) continue; o.caja(u - 1.7, v0 - 0.7, u + 1.7, v0, 0, 0.9, '#8f8d86', 'liso', '#b7b3a8'); caj(o, u - 1.4, v0 - 0.14, u + 1.4, v0, 0.9, 3.9, c); caj(o, u - 1.7, v0 - 0.5, u + 1.7, v0, 3.9, 4.4, '#33424a'); if (azar(p.s + i) > 0.55 && i < 3) { caj(o, u - 1.1, V + 1.2, u + 1.1, v0 - 0.8, 0.8, 3.3, '#eef1f0', '#dfe5e4'); for (const q of [-1.05, 0.95]) caj(o, u + q, V + 1.6, u + q + 0.12, V + 2.6, 0.1, 0.8, '#23282a'); caj(o, u - 1.1, V + 0.4, u + 1.1, V + 1.2, 0.5, 2.6, c); } }
  if (e === 2) { claraboyas(o, -11.6, v0 + 3, 0, fondo + 2, h + 1, 3); if (g === 2 || p.n === 3) placas(o, 1, v0 + 3, 12, fondo + 2.4, h + 1); else clima(o, 1, v0 + 3, 12, fondo, h + 1, 3, p.s); o.caja(-12.75, v0 + 2.2, 12.75, fondo + 3.15, h - 0.6, h + 0.3, c, 'liso', null); }
  else { placas(o, -12, v0 + 2.6, 12, fondo + 2.4, h + 1); for (let i = 0; i < 6; i++) { const z = v0 + 3 + i * ((fondo - v0) / 6); for (const u of [-12.95, 12.6]) caj(o, u, z, u + 0.35, z + 1.7, 0.6, h * (0.6 + 0.35 * azar(i + p.s)), '#6f9f45', '#86b45a'); } techoVerde(o, a + 0.3, V + 2.6, b - 0.3, v0 + 1.6, h + 2.8, p.s); }
  if (p.n < 3) aparca(o, -11.6, fondo + 5, 9, { s: p.s, lleno: 0.5, d: 4 }); else { for (const u of [-8, -3]) tanque(o, u, 16, 1.6, 6.4, '#e6e9ea', { banda: c }); } seto(o, lado < 0 ? -12.6 : 5, V + 0.3, lado < 0 ? -5 : 12.6, V + 1, 0.6);
}

/** Torre de oficinas de cada época. */
function torre(o, p, u0, v0, u1, v1, h0, h, g, e) {
  if (e === 1) { // ladrillo y cristal tostado, o franjas corridas de hormigón
    const vidrio = ['#8a6a4a', '#6f8791', '#a89070'][g], losa = ['#efe4cc', '#e6e6e0', '#b9704a'][g]; o.caja(u0, v0, u1, v1, h0, h, vidrio, 'oficina', '#a99f8f');
    if (g === 1) for (const [a, b] of [[u0, v0], [u1, v0], [u0, v1], [u1, v1]]) o.caja(a - 0.7, b - 0.7, a + 0.7, b + 0.7, h0, h + 1.4, losa, 'liso', losa); else for (let z = h0 + 2.4; z < h; z += 3.4) o.caja(u0 - 0.35, v0 - 0.35, u1 + 0.35, v1 + 0.35, z, z + 1, losa, 'liso', losa); peto(o, u0, v0, u1, v1, h, losa, 1.2);
  } else if (e === 2) { // cristal con costillas blancas o de color
    const vidrio = ['#6f9fb8', '#4f7f95', '#8fb0b4'][g], costilla = ['#f3f5f5', '#dfe5e4', '#e0782c'][g]; o.caja(u0, v0, u1, v1, h0, h, vidrio, 'oficina', '#cfd8da'); for (let u = u0; u <= u1 + 0.01; u += (u1 - u0) / 8) for (const [a, b] of [[v0 - 0.45, v0], [v1, v1 + 0.45]]) caj(o, u - 0.1, a, u + 0.1, b, h0, h + 1, costilla); for (const [a, b] of [[u0, v0], [u1, v0], [u0, v1], [u1, v1]]) o.caja(a - 0.3, b - 0.3, a + 0.3, b + 0.3, h0, h + 1.2, costilla, 'liso', costilla); peto(o, u0, v0, u1, v1, h, costilla, 1); if (g === 0) o.caja(u0 - 0.2, v0 - 0.2, u1 + 0.2, v1 + 0.2, h0 + (h - h0) * 0.6, h0 + (h - h0) * 0.6 + 3, '#33424a', 'liso', null);
  } else { // terrazas con plantas
    o.caja(u0, v0, u1, v1, h0, h, ['#8fc0c4', '#a9cfc0', '#9fb8d0'][g], 'oficina', '#dfe5e4'); let i = 0; for (let z = h0 + 3.2; z < h - 1; z += 6.6, i++) { const q = i % 2 ? 1 : -1; o.caja(u0 - (q < 0 ? 1.1 : 0.2), v0 - 1, u1 + (q > 0 ? 1.1 : 0.2), v1 + 0.2, z, z + 0.4, '#f7f7f2', 'liso', '#f7f7f2'); for (let k = 0; k < 4; k++) { const u = u0 + (k + 0.2 + 0.5 * azar(i * 5 + k)) * ((u1 - u0) / 4); caj(o, u, v0 - 0.9, u + 1.5, v0 - 0.3, z + 0.4, z + 1.1 + azar(i + k), '#5f8f3f', '#86b45a'); } } peto(o, u0, v0, u1, v1, h, '#ffffff', 0.8);
  }
}
export function despachos(o, p) {
  const e = epoca(p), g = p.s % 3; o.suelo(-F, V, F, 18, 0.14, e === 1 ? '#b7ad9c' : '#c3c1b8'); const h = [15, 33, 50 + g * 6][p.n - 1], bajo = 4.6;
  if (p.n === 1) { o.caja(-12, V + 2, 12, -1, 0, bajo, '#cfc9bb', 'bajos', null); torre(o, p, -12, V + 2, 12, -1, bajo, h, g, e); }
  else if (p.n === 2) { o.caja(-12.4, V + 1, 12.4, 1, 0, bajo, '#a9a99f', 'bajos', '#cfc9bb'); if (g === 2) { torre(o, p, -11, V + 2.4, -1, 0, bajo, h, g, e); torre(o, p, 1.6, V + 4, 11, 0, bajo, h * 0.62, g, e); } else torre(o, p, -10.4, V + 2.4, 10.4, 0, bajo, h, g, e); }
  else { o.caja(-12.6, V + 1, 12.6, 6, 0, bajo + 1, '#9aa09c', 'bajos', '#cfc9bb'); torre(o, p, -10, V + 3, 10, 3, bajo + 1, h * 0.55, g, e); torre(o, p, g === 1 ? -10 : -7.4, V + 4.4, g === 0 ? 10 : 7.4, 1.6, h * 0.55, h, g, e); }
  entrada(o, 0, V + (p.n === 1 ? 2 : 1), 4.4, 3, { marquesina: e === 1 ? '#8a6a4a' : e === 2 ? '#5e6b70' : '#ffffff', escalones: 1, sale: 1 });
  const A = p.n === 1 ? [-11.6, V + 2.4, 11.6, -1.4] : p.n === 2 ? (g === 2 ? [-10.6, V + 2.8, -1.4, -0.4] : [-10, V + 2.8, 10, -0.4]) : [g === 1 ? -9.6 : -7, V + 4.8, g === 0 ? 9.6 : 7, 1.2]; alDia(o, p, ...A, h, p.s); if (p.n === 3) { if (e === 1) antena(o, 0, -7, h, 12); if (e === 2) viga(o, '#dfe5e4', 0.6, [0, -7, h], [0, -7, h + 13]); if (e === 3) for (const u of [-4, 0, 4]) { tubo(o, u, -1.4, 0.3, h, h + 5, '#f3f3ef', 0.2, 8); caj(o, u - 0.9, -1.5, u + 0.9, -1.3, h + 2, h + 5, '#dfeef0'); } }
  if (e < 3) aparca(o, -11.8, 8 + (p.n === 3 ? 1 : 0), 9, { s: p.s, lleno: 0.75 }); else { for (const u of [-10, -4, 2, 8]) { caj(o, u, 8, u + 3.4, 14, 0.1, 0.5, '#d8cfb8', '#7f9f4c'); caj(o, u + 1, 10, u + 2.4, 12, 0.5, 1.5, '#5f8f3f', '#86b45a'); } }
}

/** Tiendas: galerías con neones, cajas de cristal y mercados de madera. «k» es el color de una cadena. */
export function tiendas(o, p, k) {
  const e = epoca(p), g = p.s % 3, c = k ?? ['#c8407a', '#2d6f9a', '#e0902c', '#3f8f6a'][p.s % 4], NOM = ['MODA', 'SUPER', 'LLAR', 'BAR', 'JOCS', 'VIDEO', 'SPORT', 'MOBIL'][(p.s + e) % 8]; o.suelo(-F, V, F, 18, 0.14, '#c3bba6'); const fondo = p.n === 1 ? -3 : p.n === 2 ? 0 : 3, h = p.n === 1 ? 5.2 : p.n === 2 ? 15 : 34;
  if (e === 1) {
    o.caja(-13, V, 13, fondo, 0, 4.4, '#cfc6b4', 'bajos', null, 'fir'); if (p.n === 1) o.caja(-13, V, 13, fondo, 4.4, h, '#d9d2c0', 'liso', '#a99f8f'); else if (p.n === 2) { o.caja(-13, V, 13, fondo, 4.4, h, ['#c9b48f', '#b9b4a8', '#a9694a'][g], g ? 'liso' : 'moderna', '#a99f8f'); for (let u = -11.6; u < 12 && g; u += 2.9) caj(o, u, V - 0.25, u + 0.5, V, 4.8, h - 0.8, mezcla(c, '#ffffff', 0.5)); } else torre(o, p, -11, V + 1, 11, fondo - 1, 4.4, h, g, 1);
    o.caja(-13, V - 0.35, 13, V, 4, 5.6, c, 'liso', c); rotulo(o, NOM, -6, V - 0.38, 4.3, 0.95, '#ffffff'); rotulo(o, NOM === 'BAR' ? 'PIZZA' : 'OFERTES', 6, V - 0.38, 4.4, 0.75, '#ffe08a'); for (const z of [3.95, 5.6]) caj(o, -13, V - 0.45, 13, V - 0.35, z, z + 0.1, '#ff8ac0'); peto(o, -13, V, 13, fondo, p.n < 3 ? h : 4.4, '#e6dfcc', 0.6, 0.35, 0); if (p.n < 3) alDia(o, p, -12, V + 1, 12, fondo - 1, h, p.s);
  } else if (e === 2) {
    if (p.n === 3) { o.caja(-13, V, 13, fondo, 0, 9, '#8fb3c0', 'oficina', '#cfd8da'); torre(o, p, -10, V + 2, 10, fondo - 2, 9, h, g, 2); } else { o.caja(-13, V, 13, fondo, 0, h + 1, p.n === 1 ? '#8fb3c0' : '#e6e9ea', p.n === 1 ? 'oficina' : 'liso', '#cfd8da'); if (p.n === 2) { o.caja(-13.1, V - 0.12, 13.1, V, 0, 4.4, '#7fa9b8', 'bajos', null, 'f'); o.caja(g === 0 ? -5 : g === 1 ? -12 : 3, V - 0.15, g === 0 ? 5 : g === 1 ? -3 : 12, V, 4.8, h, '#6f9fb8', 'oficina', '#cfd8da'); } }
    o.caja(-4.4, V - 0.3, -3.6, V, 0, 8, c, 'liso', c); o.caja(3.6, V - 0.3, 4.4, V, 0, 8, c, 'liso', c); o.caja(-4.4, V - 0.3, 4.4, V, 6.2, 8.6, c, 'liso', c); rotulo(o, NOM, 0, V - 0.32, 6.7, 1.4, '#ffffff'); peto(o, -13, V, 13, fondo, p.n === 3 ? 9 : h + 1, '#ffffff', 0.7, 0.35, 0); if (p.n < 3) alDia(o, p, -12, V + 1, 12, fondo - 1, h + 1, p.s);
  } else {
    o.caja(-12.6, V + 0.8, 12.6, fondo, 0, 4.6, '#a9cfd2', 'bajos', null, 'fir'); if (p.n === 3) torre(o, p, -10.6, V + 2, 10.6, fondo - 1, 4.6, h, g, 3); else o.caja(-12.6, V + 0.8, 12.6, fondo, 4.6, h + 0.6, p.n === 1 ? '#b98a58' : '#8fc0c4', p.n === 1 ? 'liso' : 'oficina', '#dfe5e4'); for (let u = -12.4; u < 12.6; u += 0.9) caj(o, u, V + 0.3, u + 0.22, V + 0.8, 2.9, p.n === 1 ? 6.4 : 5.4, '#c08a50'); o.caja(-12.8, V, 12.8, V + 0.9, 2.7, 2.95, '#c08a50', 'liso', '#c08a50'); if (p.n === 2) for (const z of [8, 11.4]) { o.caja(-12.6, V, 12.6, V + 0.9, z, z + 0.3, '#f7f7f2'); for (let i = 0; i < 6; i++) caj(o, -12 + i * 4.1, V + 0.1, -10 + i * 4.1, V + 0.7, z + 0.3, z + 1 + azar(i + z), '#5f8f3f', '#86b45a'); }
    caj(o, -4, V - 0.05, 4, V + 0.3, 3.4, 5, '#ffffff', '#ffffff'); rotulo(o, NOM, 0, V - 0.05, 3.75, 0.95, c); if (p.n < 3) alDia(o, p, -12, V + 1.6, 12, fondo - 0.6, h + 0.6, p.s);
  }
  aparca(o, -11.8, fondo + 3, 9, { s: p.s, lleno: 0.6 }); if (p.n > 1) aparca(o, -11.8, fondo + 9.6, 9, { s: p.s + 4, lleno: 0.35 }); caj(o, -12.6, fondo + 0.4, -10.6, fondo + 2, 0.1, 1.3, '#3f7a5a', '#2f5f46');
}
