// Convierte las parcelas en edificios. Cada cuadro de 520 m es un grupo que solo se rehace si cambia algo dentro.
import * as THREE from 'three';
import { conDetalle } from './detalle.js';
import { fundirCapas, NADA, Piezas } from './geometria.js';
import { frondosos, matFronda, matHojas } from './arboles.js';
import { pila } from './texturas.js';
import { FONDO, FONDO_HUERTA, FRENTE } from '../simulacion/red.js';
import { RAMOS } from '../simulacion/industria.js';
import { LADRILLOS, REVOCOS, TEJAS } from './colores.js';
import { HUMO, PLANTAS, tubo } from './plantas.js';
import { Obra } from './obra.js';
import { APRIETA, azar, caj, enReforma, epoca, lin } from './enseres.js';
import { despachos, nave, tallerViejo, tiendas } from './trabajo.js';
import './plantas2.js';
import './plantas3.js';

const LADO = 520, PLANTA = 3.3;
export { Obra };
export const COLOR_ZONA = { 1: ['#9ad07a', '#5fae4b', '#2c7a34'], 2: ['#7fbbe4', '#2d86c4', '#15578a'], 3: ['#f0c75a', '#e0a11b', '#b87208'], 4: ['#a4692f', '#a4692f', '#a4692f'], 5: ['#9b59a8', '#9b59a8', '#9b59a8'], 6: ['#74cfc6', '#2fa79c', '#14716a'] };
const BORDE_CLASE = ['#7a5230', null, '#ffffff', '#f0c040'];

/** Los edificios públicos y los de trabajo desde los 80 están dibujados para 36 m de fondo; la parcela tiene 26. */
const aprieto = (p) => (p.z === 5 ? (['pozo', 'caseta', 'molino'].includes(p.sv) ? 1 : APRIETA) : p.z !== 1 && p.z !== 4 && epoca(p) ? APRIETA : 1);

function casas(o, p, sitios) {
  if (p.e === 3) return villa(o, p, sitios);
  if (p.e === 2) return chalet(o, p, sitios);
  if (p.e === 1 && p.s % 5 === 2) return patio(o, p, sitios);
  if (p.e === 1 && p.s % 6 === 0) return alqueria(o, p, sitios);
  const n = p.e === 0 ? 4 : 3, a = FRENTE / n; // casas de pueblo, como las del Cabanyal
  for (let i = 0; i < n; i++) {
    const s = p.e === 0 ? p.t : p.s + i * 13, u = -FRENTE / 2 + i * a, f = 10 + azar(s) * 3, alt = p.e === 0 ? 3.9 : azar(s + 1) > 0.25 ? 6.8 : 4.2, c = p.e === 0 ? '#f3ecda' : REVOCOS[s % REVOCOS.length], v = -FONDO / 2;
    o.caja(u, v, u + a, v + f, 0, alt, c, 'balcon', null, 'ir');
    if (alt > 6) balcones(o, u, v, a, alt, 3.4, '#e2d6bf');
    if (azar(s + 5) > 0.3 || p.e === 0) o.tejado(u, v, u + a, v + f, alt, 2.1, TEJAS[s % 3]);
    else { o.suelo(u, v, u + a, v + f, alt, '#c98f6c'); o.caja(u, v, u + a, v + 0.4, alt, alt + 0.9, c); ropa(o, u + 1, v + f * 0.6, a - 2, alt); }
    o.caja(u + a / 2 - 0.7, v - 0.08, u + a / 2 + 0.7, v, 0, 2.4, ['#2f6b4f', '#1b3f8b', '#7a4a2b', '#b5402f'][s % 4]); // la puerta
    if (azar(s + 2) > 0.5) o.caja(u + 0.5, v + f, u + a * 0.6, v + f + 6, 0, 3.4, c, 'liso', TEJAS[s % 3]);
    trasera(o, u, u + a, v + f, s, false);
    if (p.e === 1 && azar(s + 7) > 0.55) sitios.push({ k: 'naranjo', u: u + a / 2, v: v + f + 8.5, e: 3.4, naranjas: true }); // el corral
  }
}

/** Ropa tendida en la terraza. */
function ropa(o, u, v, l, h) {
  const C = ['#ffffff', '#c0341d', '#2d86c4', '#f0c75a'], s = o.por('liso');
  s.tinte('#6b5236'); for (const x of [u, u + l]) s.barra([...o.en(x, v), h], [...o.en(x, v), h + 2.2], 0.15);
  s.tinte('#ded6c4').barra([...o.en(u, v), h + 2.12], [...o.en(u + l, v), h + 2.12], 0.07); // la cuerda
  for (let i = 0; i + 1 < l; i += 1.5) s.tinte(C[Math.floor(i) % 4]).cuadro([...o.en(u + i, v), h + 0.9], [...o.en(u + i + 1.1, v), h + 0.9], [...o.en(u + i + 1.1, v), h + 2.1], [...o.en(u + i, v), h + 2.1], o.n(0, -1));
}

/** Alquería: la casa grande de la huerta, con su patio. */
function alqueria(o, p, sitios) {
  const v = -FONDO / 2 + 3;
  o.suelo(-FRENTE / 2, -FONDO / 2, FRENTE / 2, FONDO / 2, 0.16, '#cfb98a'); o.caja(-9, v, 5, v + 9, 0, 7.6, '#f7f1e3', 'balcon', null, 'ir'); o.tejado(-9, v, 5, v + 9, 7.6, 2.8, TEJAS[p.s % 3], 0.8);
  o.caja(5, v + 1, 11, v + 8, 0, 4, '#f7f1e3', 'liso', null); o.tejado(5, v + 1, 11, v + 8, 4, 1.8, TEJAS[(p.s + 1) % 3]); o.caja(-9.1, v - 0.06, 5.1, v, 0, 0.9, '#1b3f8b');
  for (const [a, b] of [[-9, 8], [-3, 9], [3, 8], [9, 9]]) sitios.push({ k: 'naranjo', u: a, v: b, e: 3.4, naranjas: true }); sitios.push({ k: 'palmera', u: 10, v: v - 0.5, e: 8 });
}

/** Piscina: borde ancho de piedra, agua más baja que el borde, zona poco honda, escalerilla y tumbonas. */
function piscina(o, u0, v0, u1, v1) {
  o.suelo(u0 - 1.8, v0 - 1.6, u1 + 1.8, v1 + 1.6, 0.26, '#cdbfa4');
  for (const [a, b, c, d] of [[u0 - 0.5, v0 - 0.5, u1 + 0.5, v0], [u0 - 0.5, v1, u1 + 0.5, v1 + 0.5], [u0 - 0.5, v0, u0, v1], [u1, v0, u1 + 0.5, v1]]) o.caja(a, b, c, d, 0.1, 0.46, '#e9e2d3', 'liso', '#efe9dc');
  const m = u0 + (u1 - u0) * 0.35; o.suelo(m, v0, u1, v1, 0.3, '#2f7f92'); o.suelo(u0, v0, m, v1, 0.3, '#5aa3ab');
  for (const q of [0.35, 0.95]) o.caja(u1 - 0.1, v0 + q, u1 + 0.35, v0 + q + 0.08, 0.3, 1.15, '#c9ced1', 'liso', '#c9ced1');
  for (const q of [0.25, 0.62]) { const u = u0 + (u1 - u0) * q; o.caja(u, v1 + 0.75, u + 0.7, v1 + 1.55, 0.26, 0.6, '#f2eee4', 'liso', '#f5f1e8'); }
}

/** Vivienda cara de baja densidad: chalet con jardín y piscina. */
function chalet(o, p, sitios) {
  const c = ['#f6f1e6', '#f0dcb4', '#eef0ea'][p.s % 3];
  o.suelo(-FRENTE / 2, -FONDO / 2, FRENTE / 2, FONDO / 2, 0.16, '#86b04e'); o.suelo(-1.2, -FONDO / 2, 1.2, -4, 0.22, '#e0cfa6'); o.caja(-12.8, -13, 12.8, -12.7, 0, 1.1, '#f7f1e3');
  o.caja(-8, -5, 4, 4, 0, 6.8, c, 'moderna', null); o.tejado(-8, -5, 4, 4, 6.8, 2.6, TEJAS[p.s % 3], 1); o.caja(4, -3, 9, 4, 0, 3.6, c, 'moderna', '#e8dcc2'); o.caja(-3.6, -7, -0.4, -5, 2.8, 3.2, TEJAS[1]);
  piscina(o, -6, 7, 0.5, 10.5); for (const [k, u, v, e] of [['palmera', 9, -9, 8], ['pino', 8, 9, 7], ['arbol', -10, 9, 5], ['naranjo', -10, -9, 3.4]]) sitios.push({ k, u, v, e, naranjas: k === 'naranjo' });
}

/** Lo que hay en una azotea: antenas, depósitos de uralita, chimeneas y tendederos. Solo se ve de cerca. */
function azotea(o, u0, v0, u1, v1, h, s) {
  s = Math.floor(Math.abs(s));
  const f = o.por('fino'), en = (a, b, z) => [...o.en(u0 + (u1 - u0) * a, v0 + (v1 - v0) * b), h + z], n = 2 + (s % 3);
  for (let i = 0; i < n; i++) { const a = 0.12 + azar(s + i) * 0.76, b = 0.62 + azar(s + i * 3) * 0.3, z = 2.6 + azar(s + i * 5) * 2; f.tinte('#6d6f70').barra(en(a, b, 0), en(a, b, z), 0.09); for (const q of [0.2, 0.6, 1]) { const [x, y] = en(a, b, 0); f.barra([x - 0.7, y, h + z - q], [x + 0.7, y, h + z - q], 0.06); } }
  for (let i = 0; i < 1 + (s % 2); i++) { const [x, y] = en(0.2 + i * 0.5, 0.82, 0); f.tinte('#b9b7ae').barra([x, y, h], [x, y, h + 1.7], 1.5); f.tinte('#a6a49b').barra([x, y, h + 1.7], [x, y, h + 1.85], 1.65); }
  // trastos: claraboyas, casetones, tubos de ventilación y una bajante que cruza el suelo
  const A = Math.abs((u1 - u0) * (v1 - v0)), caja = (a, b, l, w, z, c, t) => { const [X, Y] = [u0 + (u1 - u0) * a, v0 + (v1 - v0) * b], q = (i, j, k) => [...o.en(X + i * l, Y + j * w), h + k]; f.tinte(c); for (const [i, j, i2, j2, n] of [[0, 0, 1, 0, [0, -1]], [1, 0, 1, 1, [1, 0]], [1, 1, 0, 1, [0, 1]], [0, 1, 0, 0, [-1, 0]]]) f.cuadro(q(i, j, 0), q(i2, j2, 0), q(i2, j2, z), q(i, j, z), o.n(...n)); f.tinte(t).cuadro(q(0, 0, z), q(1, 0, z), q(1, 1, z), q(0, 1, z), [0, 0, 1]); };
  for (let i = 0; i < Math.min(9, A / 28); i++) {
    const a = 0.08 + azar(s + i * 7.1) * 0.78, b = 0.1 + azar(s + i * 9.7) * 0.74, k = Math.floor(azar(s + i * 3.3) * 5);
    if (k === 0) caja(a, b, 1.5, 1, 0.5, '#d8d4c8', '#7f9aa6'); else if (k === 1) caja(a, b, 1.1, 0.8, 1.1, '#bdb8ab', '#a5a094'); else if (k === 2) caja(a, b, 0.55, 0.55, 1.5, '#b98a6c', '#5d5148');
    else if (k === 3) { const [X, Y] = en(a, b, 0); f.tinte('#8f9290').barra([X, Y, h], [X, Y, h + 1.2], 0.28); f.tinte('#6d6f70').barra([X, Y, h + 1.2], [X, Y, h + 1.4], 0.5); } else f.tinte('#8d8f8e').barra(en(a, b, 0.2), en(Math.min(0.95, a + 0.3), b, 0.2), 0.16);
  }
  if (A > 110 && s % 3 !== 1) { const l = Math.min(6, (u1 - u0) * 0.4); tendida(o, u0 + (u1 - u0) * 0.1, v0 + (v1 - v0) * 0.42, l, h, s); }
  const [x, y] = en(0.86, 0.3, 0); f.tinte('#c79a7c').barra([x, y, h], [x, y, h + 2], 0.8); f.tinte('#8a5a44').barra([x, y, h + 2], [x, y, h + 2.25], 1.05);
}

const PRENDAS = ['#f4f2ea', '#e9e4d6', '#7fb3c4', '#c0574a', '#f4f2ea', '#d9b25f', '#50708c', '#dcd6c8'];
/** Tendedero de azotea: dos palos, la cuerda y la colada. */
function tendida(o, u, v, l, h, s) {
  const f = o.por('fino'), q = (x, z) => [...o.en(x, v), z]; f.tinte('#77706a'); for (const x of [u, u + l]) f.barra(q(x, h), q(x, h + 2), 0.09); f.barra(q(u, h + 1.95), q(u + l, h + 1.95), 0.04);
  for (let i = 0.3, k = 0; i + 1 < l; k++) { const a = 0.55 + azar(s + k) * 0.75, z = 0.7 + azar(s + k * 3) * 0.6; if (azar(s + k * 5) > 0.2) f.tinte(PRENDAS[(s + k) % 8]).cuadro(q(u + i, h + 1.93 - z), q(u + i + a, h + 1.93 - z), q(u + i + a, h + 1.93), q(u + i, h + 1.93), o.n(0, -1)); i += a + 0.12; }
}

/** Lo que cuelga de una fachada con gente dentro: coladas, toldos verdes y persianas de esparto. «lado» −1 es la calle y 1 el patio. */
function vecindad(o, u0, u1, v, h0, h1, s, lado = -1, cuanto = 0.2, balcon = 0) {
  const f = o.por('fino'), n = Math.max(1, Math.round((u1 - u0) / 3.6)), w = (u1 - u0) / n, pisos = Math.max(1, Math.round((h1 - h0) / PLANTA)), P = (h1 - h0) / pisos;
  for (let j = 0; j < pisos; j++) for (let i = 0; i < n; i++) {
    const t = Math.floor(Math.abs(s) + i * 31 + j * 57), d = azar(t * 1.37); if (d > cuanto) continue;
    const x = u0 + i * w + w * 0.24, a = w * 0.54, z = h0 + j * P, q = (X, D, Z) => [...o.en(lado < 0 ? X : 2 * x + a - X, v + lado * D), Z], N = o.n(0, lado);
    if (d < cuanto * 0.6) { f.tinte('#6f7476').barra(q(x, 0.42, z + 0.72), q(x + a, 0.42, z + 0.72), 0.05); for (const b of [x, x + a]) f.barra(q(b, -0.75, z + 0.72), q(b, 0.44, z + 0.72), 0.05); for (let k = 0; k < 4; k++) { const b = x + (a / 4) * k, l = 0.45 + azar(t + k) * 0.5; f.tinte(PRENDAS[(t + k * 3) % 8]).cuadro(q(b + 0.04, 0.42, z + 0.72 - l), q(b + a / 4 - 0.04, 0.42, z + 0.72 - l), q(b + a / 4 - 0.04, 0.42, z + 0.72), q(b + 0.04, 0.42, z + 0.72), N); } }
    else { const c = ['#3f6b52', '#6d7f8c', '#b5a998'][s % 3]; f.tinte(c).cuadro(q(x - 0.1, 0.95, z + 1.75), q(x + a + 0.1, 0.95, z + 1.75), q(x + a + 0.1, -balcon - 0.05, z + 2.75), q(x - 0.1, -balcon - 0.05, z + 2.75), [...o.n(0, lado * 0.7).slice(0, 2), 0.7]); }
  }
}

/** Balcones de verdad, con su losa y su barandilla. */
function balcones(o, u, v, a, alt, desde, color) {
  const f = o.por('fino'), n = Math.max(1, Math.round(a / 3.6)), w = a / n;
  for (let h = desde; h < alt - 2; h += (alt - desde) / Math.round((alt - desde) / PLANTA)) for (let i = 0; i < n; i++) {
    const x0 = u + i * w + w * 0.1, x1 = u + (i + 1) * w - w * 0.1, y = v - 0.75, q = (x, z, k) => [...o.en(x, z), k];
    f.tinte(color).cuadro(q(x0, y, h), q(x1, y, h), q(x1, v, h), q(x0, v, h), [0, 0, 1]); f.cuadro(q(x0, y, h - 0.18), q(x1, y, h - 0.18), q(x1, y, h), q(x0, y, h), o.n(0, -1));
    f.tinte('#8b7a66').cuadro(q(x1, y, h - 0.18), q(x0, y, h - 0.18), q(x0, v, h - 0.18), q(x1, v, h - 0.18), [0, 0, -1]);
    f.tinte('#33383b'); f.barra(q(x0, y, h + 0.95), q(x1, y, h + 0.95), 0.07); for (let k = 0; k <= 6; k++) { const x = x0 + ((x1 - x0) * k) / 6; f.cuadro(q(x - 0.04, y, h), q(x + 0.04, y, h), q(x + 0.04, y, h + 0.95), q(x - 0.04, y, h + 0.95), o.n(0, -1)); }
  }
}

/** Patio de atrás: tapia encalada, suelo de barro o tierra, lavadero, trastero, parra y macetas. v0 es la pared de la casa. */
function trasera(o, u0, u1, v0, s, cobertizo = true) {
  if (o.sinPatio) return; // por detrás pasa otra calle
  const v1 = FONDO / 2 - 0.1, q = Math.floor(azar(s * 1.3) * 4), c = ['#e9dfc8', '#dccdb0', '#e4d3bd', '#cfc3ab'][q], h = 1.9 + azar(s + 3) * 0.5, k = '#b9694a';
  o.suelo(u0, v0, u1, v1, 0.15, ['#b98a68', '#a99a78', '#c2b190', '#8f9a5a'][(q + (s & 1)) % 4], q ? 'liso' : 'terraza', 1 / 8);
  o.caja(u0, v1 - 0.25, u1, v1, 0, h, c, 'liso', k); o.caja(u0, v0, u0 + 0.22, v1, 0, h, c, 'liso', k); o.caja(u1 - 0.22, v0, u1, v1, 0, h, c, 'liso', k);
  const a = s % 2 ? u0 + 0.3 : u1 - 3.3, l = Math.min(3, u1 - u0 - 1);
  if (cobertizo && azar(s + 6) > 0.35) { o.caja(a, v1 - 2.9, a + l, v1 - 0.25, 0, 2.7, ['#d8c6a4', '#c9a98a', '#e6dac0'][s % 3], 'liso', s % 3 ? TEJAS[s % 4] : '#8d9499'); caj(o, a + l * 0.35, v1 - 2.96, a + l * 0.65, v1 - 2.9, 0.1, 2.1, '#3f5f4a'); }
  const b = s % 2 ? u1 - 2.4 : u0 + 0.5; caj(o, b, v0 + 0.1, b + 1.7, v0 + 0.9, 0.15, 0.95, '#d9d4c4', '#9fb4b8'); // la pila de lavar
  for (let i = 0; i < 5; i++) { const u = u0 + 0.5 + azar(s + i * 2.7) * (u1 - u0 - 1), v = i % 2 ? v0 + 0.5 : v1 - 0.6; caj(o, u - 0.2, v - 0.2, u + 0.2, v + 0.2, 0.15, 0.55, k, null); caj(o, u - 0.32, v - 0.32, u + 0.32, v + 0.32, 0.55, 1 + azar(s + i) * 0.4, ['#4f7a35', '#6b8d3e', '#b8443a'][i % 3]); }
  if (azar(s + 8) > 0.55) { const m = (u0 + u1) / 2, w = Math.min(2.6, (u1 - u0) / 2 - 0.6); for (const x of [m - w, m + w]) lin(o, '#6b5236', 0.12, [x, v0 + 3.2, 0.1], [x, v0 + 3.2, 2.5]); o.caja(m - w - 0.2, v0, m + w + 0.2, v0 + 3.4, 2.45, 2.75, '#55773a', 'liso', '#6c8f42'); } // la parra
}

/** Ciutat Vella: fachadas estrechas y pegadas, cada una de su padre y de su madre, con patio detrás. */
function fincaVieja(o, p, nivel) {
  const n = 3, a = FRENTE / n, v = -FONDO / 2;
  for (let i = 0; i < n; i++) {
    const s = p.s + i * 7, u = -FRENTE / 2 + i * a, alt = 3.8 + (nivel === 1 ? 1 + (s % 2) : (p.e === 2 ? 3 : 2) + nivel - 2 + (s % 3)) * PLANTA, f = 15 + azar(s) * 3, c = REVOCOS[(s * 5 + i) % REVOCOS.length];
    o.caja(u, v, u + a, v + f, 0, 3.8, ['#d9c7a2', '#cdb892', '#e6dac0'][s % 3], 'bajos', null, 'fir'); o.caja(u, v, u + a, v + f, 3.8, alt, c, 'balcon', null, 'ir');
    o.caja(u, v - 0.35, u + a, v + 0.1, alt - 0.35, alt + 0.15, '#efe4cb', 'liso', '#efe4cb'); balcones(o, u, v, a, alt, 3.8, '#d9cdb4');
    if (azar(s + 5) > 0.35) o.tejado(u, v, u + a, v + f, alt, 1.9, TEJAS[s % 4]); else { o.suelo(u, v, u + a, v + f, alt, '#c08c6c', 'terraza', 1 / 8); azotea(o, u, v, u + a, v + f, alt, s); }
    if (azar(s + 2) > 0.3) { const h = 3.4 + (s % 2) * PLANTA; o.caja(u, v + f, u + a, FONDO / 2 + 1, 0, h, c, 'medianera', null); o.tejado(u, v + f, u + a, FONDO / 2 + 1, h, 1.3, TEJAS[(s + 1) % 4], 0.2); }
  }
}

function finca(o, p, nivel, sitios) {
  if (p.e === 0) return bloqueBarato(o, p, nivel);
  if (p.e === 3) return nivel === 2 ? palacete(o, p) : torreLujo(o, p, sitios);
  if (p.e === 2) return fincaCara(o, p, nivel);
  if (nivel === 2 && p.s % 4 === 1) return modernista(o, p);
  if (nivel === 3 && p.s % 3 === 1) return torre(o, p);
  const n = nivel === 2 ? 2 : 1, a = FRENTE / n, v = -FONDO / 2;
  for (let i = 0; i < n; i++) {
    const s = p.s + i * 7, u = -FRENTE / 2 + i * a, plantas = nivel === 2 ? 4 + (s % 2) : 8 + (s % 3), alt = 4 + plantas * PLANTA, f = nivel === 2 ? 15 : 17;
    const c = nivel === 2 ? REVOCOS[s % REVOCOS.length] : LADRILLOS[s % LADRILLOS.length];
    o.caja(u, v, u + a, v + f, 0, 4, '#e8dcc2', 'bajos', null, 'fir');
    o.caja(u, v, u + a, v + f, 4, alt, c, nivel === 2 ? 'balcon' : 'ladrillo', '#c08c6c', 'ir');
    o.caja(u, v - 0.5, u + a, v + 0.2, alt - 0.2, alt + 0.7, '#efe4cb', 'liso', '#efe4cb');
    balcones(o, u, v, a, alt, 4, '#d9cdb4'); vecindad(o, u, u + a, v - 0.7, 4, alt, s, -1, 0.16, 0.7); vecindad(o, u, u + a, v + f, 4, alt, s + 5, 1, 0.24); azotea(o, u, v, u + a, v + f, alt, s);
    trasera(o, u, u + a, v + f, s); if (azar(s + 9) > 0.35) sitios.push({ k: azar(s) > 0.8 ? 'palmera' : 'arbol', u: u + a * (0.25 + azar(s + 4) * 0.5), v: v + f + 5, e: 5 + azar(s + 2) * 3 }); // el patio de atrás
    const k = u + a * 0.3; // caseta de la escalera, como los miramares
    o.caja(k, v + 5, k + 4.4, v + 10, alt, alt + (nivel === 2 && s % 4 === 0 ? 5.6 : 3), '#ecdcb8', 'liso', TEJAS[s % 3]);
  }
}

/** Casas nuevas de dos plantas alrededor de un patio con naranjos. */
function patio(o, p, sitios) {
  const F = FRENTE / 2, v = -FONDO / 2, c = REVOCOS[p.s % REVOCOS.length]; o.suelo(-F, v, F, FONDO / 2, 0.15, '#cfb98a');
  for (const [a, b] of [[-F, -F + 8], [F - 8, F]]) { o.caja(a, v, b, v + 20, 0, 6.6, c, 'balcon', null, 'ir'); o.tejado(a, v, b, v + 20, 6.6, 1.8, TEJAS[p.s % 4]); balcones(o, a, v, 8, 6.6, 3.4, '#e2d6bf'); }
  o.caja(-F + 8, v + 14, F - 8, v + 20, 0, 6.6, c, 'balcon', null, ''); o.tejado(-F + 8, v + 14, F - 8, v + 20, 6.6, 1.6, TEJAS[p.s % 4]);
  o.caja(-F + 8, v, -1.4, v + 0.4, 0, 2.2, c); o.caja(1.4, v, F - 8, v + 0.4, 0, 2.2, c); o.caja(-1, v + 6, 1, v + 8, 0, 0.8, '#d8cfb8', 'liso', '#5b9bb0');
  for (const [u, w] of [[-3, 4], [3, 4], [-3, 10.5], [3, 10.5]]) sitios.push({ k: 'naranjo', u, v: v + w, e: 3, naranjas: true });
}

/** Finca modernista de Eixample: miradores, cerámica de colores y una torrecilla en la esquina. */
function modernista(o, p) {
  const v = -FONDO / 2, F = FRENTE / 2, alt = 4.4 + 4 * PLANTA, c = ['#f3e2c0', '#e9c3a6', '#cfe0d2', '#f0d58e'][(p.s >> 2) % 4], cer = ['#2f7d6b', '#1b3f8b', '#b5402f'][(p.s >> 3) % 3];
  o.caja(-F, v, F, v + 17, 0, 4.4, '#e4d8bd', 'bajos', null, 'fir'); o.caja(-F, v, F, v + 17, 4.4, alt, c, 'balcon', '#c08c6c', 'ir'); balcones(o, -F, v, FRENTE, alt, 4.4, '#efe4cb');
  for (const u of [-7.4, 4.2]) { o.caja(u, v - 1.25, u + 3.2, v, 4.6, alt - 1.2, '#f7f1e3', 'moderna', cer); o.caja(u - 0.2, v - 1.45, u + 3.4, v, alt - 1.2, alt - 0.8, cer); }
  o.caja(-F, v - 0.25, F, v + 0.05, 4.2, 4.6, cer); o.caja(-F, v - 0.5, F, v + 0.2, alt - 0.3, alt + 0.5, '#efe4cb', 'liso', '#efe4cb'); for (let u = -F + 1.2; u < F - 1; u += 2.6) o.caja(u, v - 0.4, u + 1, v, alt + 0.5, alt + 1.5, cer);
  const e = p.s % 2 ? -F : F - 5; o.caja(e, v - 0.3, e + 5, v + 5, alt, alt + 4, c, 'balcon', null); tubo(o, e + 2.5, v + 2.4, 2.9, alt + 4, alt + 5, cer, 2.7, 10); tubo(o, e + 2.5, v + 2.4, 2.7, alt + 5, alt + 7.6, cer, 0.9, 10); tubo(o, e + 2.5, v + 2.4, 0.18, alt + 7.6, alt + 10, '#6d6f70', 0.05, 5);
  azotea(o, -F + 6, v + 5, F - 6, v + 17, alt, p.s); trasera(o, -F, 0, v + 17, p.s); trasera(o, 0, F, v + 17, p.s + 5);
}

/** Torre de los setenta: ladrillo caravista, bandas blancas de terraza y toldos verdes. */
function torre(o, p) {
  const v = -FONDO / 2 + 2, alt = 4 + (11 + (p.s % 4)) * PLANTA, c = LADRILLOS[p.s % LADRILLOS.length], L = o.por('liso');
  o.suelo(-FRENTE / 2, -FONDO / 2, FRENTE / 2, FONDO / 2, 0.16, '#c9bfa8'); o.caja(-11, v, 11, v + 17, 0, 4, '#e8dcc2', 'bajos', '#b9a988', 'fir'); o.caja(-9, v + 1, 9, v + 16, 4, alt, c, 'ladrillo', '#b08a6c', 'ir');
  for (let h = 4, i = 0; h < alt - 1; h += PLANTA, i++) for (const u of [-9.6, 2.2]) { o.caja(u, v - 0.8, u + 7.4, v + 1, h, h + 1, '#f3eee2', 'liso', '#d8c6a4'); if ((i * 7 + p.s + (u > 0)) % 3 === 0) L.tinte(['#2f6b4f', '#d79b3a', '#33628c'][p.s % 3]).cuadro([...o.en(u + 0.6, v - 1.1), h + 2], [...o.en(u + 4, v - 1.1), h + 2], [...o.en(u + 4, v + 1), h + 3], [...o.en(u + 0.6, v + 1), h + 3], [0, 0, 1]); }
  o.caja(-3, v + 5, 3, v + 11, alt, alt + 3, '#efe4cb', 'liso', TEJAS[0]); azotea(o, -9, v + 1, 9, v + 16, alt, p.s);
}

/** Lujo bajo: villa moderna de cubos blancos o villa vieja con torre. Las dos, detrás de un seto. */
function villa(o, p, sitios) {
  const F = FRENTE / 2, v = -FONDO / 2; o.suelo(-F, v, F, FONDO / 2, 0.16, '#7fae48'); o.suelo(-1.6, v, 1.6, -4, 0.22, '#e8dcc0');
  for (const [a, b] of [[-F, -2], [2, F]]) o.caja(a, v, b, v + 0.9, 0, 1.9, '#4a7a34', 'liso', '#5b8f3e'); o.caja(-2.3, v, -1.8, v + 0.7, 0, 2.6, '#efe4cb', 'liso', '#efe4cb'); o.caja(1.8, v, 2.3, v + 0.7, 0, 2.6, '#efe4cb', 'liso', '#efe4cb');
  if (p.s % 2) {
    o.caja(-10, -5, 6, 4, 0, 3.6, '#f7f6f1', 'moderna', '#e4e0d6'); o.caja(-6, -7, 10, 2, 3.6, 7, '#ffffff', 'moderna', '#dedad0'); o.caja(6.2, -4, 9.6, 1.6, 0, 3.6, '#8a6a4c'); o.caja(-10.3, -5.3, 6.3, -5, 3.3, 3.7, '#3a3a38');
    o.caja(-9, 6, 5, 11.4, 0.1, 0.36, '#f4f1e8', 'liso', '#36b0d4'); for (const u of [7, 9.4]) o.caja(u, 7, u + 0.8, 9.4, 0.16, 0.6, '#ffffff', 'liso', '#e8dcc0');
  } else {
    o.caja(-8, -5, 5, 5, 0, 7.4, '#f0d9a6', 'balcon', null); o.tejado(-8, -5, 5, 5, 7.4, 3, TEJAS[1], 1); o.caja(5, -6, 10, -1, 0, 12.4, '#f0d9a6', 'balcon', null); tubo(o, 7.5, -3.5, 3.7, 12.4, 15.8, '#1b5f8b', 0.3, 4);
    for (const u of [-7, -4, -1, 2, 4.6]) o.caja(u, -8, u + 0.4, -7.6, 0, 3.2, '#ffffff'); o.caja(-8, -8.2, 5.4, -5, 3.2, 3.6, '#ffffff', 'liso', '#d9a07a'); o.caja(-6, 7, 2, 11.4, 0.1, 0.36, '#e8f0ee', 'liso', '#46b4d2');
  }
  for (const [k, u, w, e] of [['palmera', -11, -9, 9], ['palmera', 11, -9.5, 8], ['pino', 11, 10, 7], ['arbol', -11, 8, 5]]) sitios.push({ k, u, v: w, e });
}

/** Lujo medio: palacete señorial con columnas, cúpulas y portero. */
function palacete(o, p) {
  const v = -FONDO / 2 + 3, F = 12, alt = 5 + 3 * 3.9, c = ['#f4ead2', '#f1f0ea', '#ecd3c0'][p.s % 3], z = ['#51707e', '#5f8f8a', '#3f4e63'][(p.s >> 2) % 3];
  o.suelo(-FRENTE / 2, -FONDO / 2, FRENTE / 2, FONDO / 2, 0.18, '#d9cfb8'); o.caja(-F, v, F, v + 16, 0, 5, '#d8ccb0', 'balcon', null, 'ir'); o.caja(-F, v, F, v + 16, 5, alt, c, 'balcon', '#b98a68', 'ir'); balcones(o, -F, v, F * 2, alt, 5, '#f7f1e3');
  for (const u of [-F, -4.4, 3.8, F - 0.6]) o.caja(u, v - 0.4, u + 0.6, v, 0, alt, '#fbf7ec', 'liso', '#fbf7ec'); o.caja(-F - 0.4, v - 0.8, F + 0.4, v + 0.3, alt, alt + 0.8, '#fbf7ec', 'liso', '#fbf7ec'); o.caja(-F - 0.2, v - 0.55, F + 0.2, v, 4.8, 5.2, '#fbf7ec', 'liso', '#fbf7ec');
  o.caja(-F + 0.6, v + 0.6, F - 0.6, v + 15.4, alt + 0.8, alt + 3.4, z, 'liso', '#5b6468'); for (const u of [-7, -2.4, 2.2, 6.6]) o.caja(u - 0.7, v + 0.2, u + 0.7, v + 1, alt + 0.9, alt + 2.8, '#fbf7ec', 'liso', z);
  for (const u of [-F + 2.6, F - 2.6]) { tubo(o, u, v + 2.6, 2.7, alt + 0.8, alt + 3.8, c, 2.7, 10); tubo(o, u, v + 2.6, 2.9, alt + 3.8, alt + 6.6, z, 1.1, 10); tubo(o, u, v + 2.6, 0.2, alt + 6.6, alt + 9, '#c9a24a', 0.05, 5); }
  o.caja(-1.6, v - 1.6, 1.6, v, 3.4, 3.7, '#3a3a38', 'liso', '#8c2f28'); for (const u of [-9, -5.4, 5.4, 9]) tubo(o, u, -FONDO / 2 + 1.1, 0.6, 0.2, 2, '#3f7a35', 0.15, 7);
}

/** Lujo alto: torre de cristal girada en plantas, con jardín y piscina en la azotea. */
function torreLujo(o, p, sitios) {
  const v = -8, n = 13 + (p.s % 5), c = ['#e9eef0', '#e8dcc8', '#d5e0e4'][p.s % 3], F = FRENTE / 2; o.suelo(-F, -FONDO / 2, F, FONDO / 2, 0.18, '#86b04e'); o.suelo(-2, -FONDO / 2, 2, v, 0.24, '#efe6d2');
  o.caja(-7, v + 1, 7, v + 15, 0, 5, '#6d6458', 'oficina', '#c9bfa8'); for (let i = 0; i < n; i++) { const h = 5 + i * PLANTA, q = (i + p.s) % 4 < 2 ? 0.9 : -0.9; o.caja(-8.4 + q, v + 0.6, 8.4 + q, v + 15.4, h, h + 0.55, '#ffffff', 'liso', '#efe6d2'); o.caja(-7.6, v + 1.4, 7.6, v + 14.6, h + 0.55, h + PLANTA, c, 'oficina', null); }
  const alt = 5 + n * PLANTA; o.caja(-8.4, v + 0.6, 8.4, v + 15.4, alt, alt + 1, '#ffffff', 'liso', '#d9c7a2'); o.caja(-5, v + 3, 3, v + 7, alt + 1, alt + 1.3, '#f4f1e8', 'liso', '#36b0d4'); o.caja(-3, v + 9, 4, v + 13.6, alt + 1, alt + 4, c, 'oficina', '#5f8f3e');
  for (const [k, u, w, e] of [['palmera', -10.5, -10, 9], ['palmera', 10.5, -10, 9], ['arbol', -10, 10, 6], ['pino', 10, 10, 7]]) sitios.push({ k, u, v: w, e });
}

/** Vivienda barata: bloques iguales, sin adornos, con los bajos cerrados. */
function bloqueBarato(o, p, nivel) {
  const v = -FONDO / 2, F = FRENTE / 2, plantas = nivel === 2 ? 5 : 10, alt = 1 + plantas * PLANTA, c = ['#c9a98a', '#cdbf9f', '#b9917a', '#c7b9a2'][p.t % 4]; // toda la calle del mismo color
  for (const [a, b] of [[v, v + 10.5], [v + 14.5, v + 25]]) { o.caja(-F + 0.6, a, F - 0.6, b, 0, 1, '#8f8778'); o.caja(-F + 0.6, a, F - 0.6, b, 1, alt, c, 'ladrillo', '#9c9184', 'ir'); o.caja(-1.6, a + 3, 1.6, a + 7, alt, alt + 2.4, '#a79c8d', 'liso', '#8f8778'); azotea(o, -F + 0.6, a, F - 0.6, b, alt, p.s + a); o.caja(-F + 0.35, a - 0.25, F - 0.35, a, alt - 0.3, alt, '#a79c8d'); vecindad(o, -F + 0.6, F - 0.6, a, 1, alt, p.s, -1, 0.3); vecindad(o, -F + 0.6, F - 0.6, b, 1, alt, p.s + 3, 1, 0.3); }
  o.caja(-1.4, v - 0.12, 1.4, v, 1, alt, '#8a7f70'); // la caja de la escalera
}

/** Vivienda cara: finca con terrazas, jardín delante y ático retranqueado. */
function fincaCara(o, p, nivel) {
  const v = -FONDO / 2 + 5, F = FRENTE / 2, alt = (nivel === 2 ? 5 : 9) * PLANTA + 3.6, c = ['#f6f1e6', '#efe2c8', '#e9e6de'][p.s % 3];
  o.suelo(-F, -FONDO / 2, F, FONDO / 2, 0.18, '#86a84e'); o.suelo(-1.8, -FONDO / 2, 1.8, v, 0.24, '#e0cfa6');
  o.caja(-F + 2, v, F - 2, v + 14, 0, 3.6, '#7d6a55', 'liso'); o.caja(-F + 2, v, F - 2, v + 14, 3.6, alt, c, 'moderna', '#c9a183');
  for (let h = 3.6; h < alt - 1; h += PLANTA) o.caja(-F + 1.2, v - 1.7, F - 1.2, v, h - 0.25, h + 0.75, '#ffffff', 'liso', '#d8c6a4');
  for (const u of [-F + 1.2, F - 1.5]) o.caja(u, v - 1.7, u + 0.3, v + 0.3, 3.3, alt, '#f3efe6', 'liso', '#f3efe6'); // las terrazas se cierran por los lados
  o.caja(-F + 5, v + 3, F - 5, v + 11, alt, alt + 3.2, c, 'moderna', '#c06d45');
  piscina(o, 5, v + 16.2, 10.6, v + 18.9);
  azotea(o, -F + 5, v + 3, F - 5, v + 11, alt + 3.2, p.s);
}

function comercio(o, p, k) {
  const v = -FONDO / 2, c = p.n === 1 && k ? k : REVOCOS[(p.s + 3) % REVOCOS.length], F = FRENTE / 2;
  if (k) { o.caja(-F + 0.6, v - 0.9, F - 0.6, v - 0.25, 3.5, 5.1, k, 'liso', k); o.caja(-F * 0.62, v - 1, F * 0.62, v - 0.9, 4, 4.65, '#fbf6e8', 'liso', '#fbf6e8'); o.caja(F - 1.5, v - 2.6, F - 1.15, v - 0.9, 5.4, 8.6, k, 'liso', k); } // rótulo de cadena
  if (p.n === 1) { o.caja(-F, v, F, v + 14, 0, 4.6, '#efe2c4', 'bajos', '#b98a68', 'fir'); o.caja(-F, v - 0.3, F, v, 4.2, 5.8, c, 'liso', c); toldos(o, p, v, 5, k); azotea(o, -F, v, F, v + 14, 4.6, p.s); for (const u of [-6, 6]) { o.caja(u - 1, v + 14, u + 1, v + 14.12, 0, 2.5, '#7a5236'); o.caja(u + 2, v + 14, u + 3.6, v + 14.1, 1.3, 2.7, '#3f5661'); } }
  else if (p.n === 2) { o.caja(-F, v, F, v + 17, 0, 4.4, '#e8dcc2', 'bajos', null, 'fir'); o.caja(-F, v, F, v + 17, 4.4, 17.6, c, 'balcon', '#c08c6c', 'ir'); o.caja(-3, v + 4, 3, v + 9, 17.6, 22, '#ecdcb8', 'liso', '#4d7d8c'); toldos(o, p, v, 4, k); balcones(o, -F, v, FRENTE, 17.6, 4.4, '#d9cdb4'); azotea(o, -F, v, F, v + 17, 17.6, p.s); }
  else { o.caja(-F, v, F, v + 20, 0, 4.4, '#d9d4c8', 'bajos', '#a99f8f', 'fir'); o.caja(-F + 2, v + 1, F - 2, v + 17, 4.4, 34, '#dfe3e0', 'oficina', '#a99f8f'); azotea(o, -F + 2, v + 1, F - 2, v + 17, 34, p.s); }
}

/** Oficinas: ladrillo y persiana, bloque de hormigón o torre de cristal. */
function oficinas(o, p) {
  const F = FRENTE / 2, v = -FONDO / 2, s = p.s % 3; o.suelo(-F, v, F, FONDO / 2, 0.14, '#b7b3a8');
  if (p.n === 1) { const h = 14; o.caja(-F + 1, v + 2, F - 1, v + 17, 0, 3.8, '#cfc6b4', 'bajos', '#a99f8f'); o.caja(-F + 1, v + 2, F - 1, v + 17, 3.8, h, ['#d9c9ac', '#c9b095', '#cfd2cc'][s], 'oficina', '#a99f8f'); o.caja(-F + 0.7, v + 1.7, F - 0.7, v + 17.3, h, h + 0.8, '#efe9da', 'liso', '#a99f8f'); azotea(o, -F + 2, v + 3, F - 2, v + 16, h + 0.8, p.s); }
  else if (p.n === 2) { const h = 32; o.caja(-F + 1, v + 1, F - 1, v + 19, 0, 4.4, '#8d9290', 'bajos', '#8d9290'); o.caja(-F + 2.4, v + 2, F - 2.4, v + 18, 4.4, h, ['#c3c8c4', '#b8a78f', '#d8d4c8'][s], 'oficina', '#8f8b80'); for (const u of [-F + 1.6, F - 2.4]) o.caja(u, v + 1.6, u + 0.8, v + 18.4, 4.4, h + 1.4, '#e6e1d3'); o.caja(-4, v + 6, 4, v + 13, h, h + 4, '#a7a79f'); azotea(o, -F + 3, v + 3, F - 3, v + 17, h, p.s); }
  else { const h = 52 + s * 5, c = ['#7fa3ae', '#5f8791', '#93a9a6'][s]; o.caja(-F + 0.6, v + 1, F - 0.6, v + 22, 0, 5.4, '#7c8785', 'bajos', '#d5d2c6'); o.caja(-F + 2.6, v + 3, F - 2.6, v + 20, 5.4, h, c, 'oficina', '#6f7674');
    for (const u of [-F + 2.2, -0.35, F - 2.9]) o.caja(u, v + 2.6, u + 0.7, v + 3, 5.4, h + 2, '#e9ece9'); for (const u of [-F + 2.2, -0.35, F - 2.9]) o.caja(u, v + 20, u + 0.7, v + 20.4, 5.4, h + 2, '#e9ece9'); o.caja(-F + 2.2, v + 2.6, F - 2.2, v + 20.4, h, h + 1, '#e9ece9', 'liso', '#9a9f9b'); o.caja(-5, v + 7, 5, v + 15, h + 1, h + 5.5, '#6e7a7c', 'liso', '#9a9f9b'); if (s) o.caja(-0.3, v + 10.7, 0.3, v + 11.3, h + 5.5, h + 15, '#b7bcb8'); }
}

function toldos(o, p, v, n, k) {
  const C = ['#b5402f', '#2f6b4f', '#d79b3a', '#33628c'], a = FRENTE / n;
  for (let i = 0; i < n; i++) {
    const u = -FRENTE / 2 + i * a + 0.8;
    if (k || azar(p.s + i) > 0.35) o.por('liso').tinte(k ?? C[(p.s + i) % 4]).cuadro([...o.en(u, v - 2), 2.7], [...o.en(u + a - 1.6, v - 2), 2.7], [...o.en(u + a - 1.6, v), 3.5], [...o.en(u, v), 3.5], [0, 0, 1]);
  }
}

function chimenea(o, u, v, alt) {
  tubo(o, u, v, 1.7, 0, alt, '#b0643f', 0.95, 10); tubo(o, u, v, 1.3, alt - 1.2, alt, '#7c4229', 1.25, 10);
}

/** Cada ramo tiene su aspecto: qué hay en el patio y qué sale por la chimenea. */
const PATIOS = {
  mueble(o) { for (let i = 0; i < 4; i++) { o.caja(7, -9 + i * 5, 11.4, -6 + i * 5, 0, 1.2 + (i % 2) * 0.8, '#c79a5b', 'liso', '#dbb377'); } },
  seda(o, p) { for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) tubo(o, 7.4 + j * 3, -7 + i * 5, 1.1, 0, 1.8, ['#e9b8c4', '#f0c75a', '#a9c6d6'][(i + j + p.s) % 3], 1.1, 10); },
  conserva(o) { for (let i = 0; i < 5; i++) { o.caja(7 + (i % 2) * 2.4, -9 + i * 3.6, 9 + (i % 2) * 2.4, -6.8 + i * 3.6, 0, 1.4, '#b88b4f', 'liso', ['#e8730c', '#c0341d', '#5fae4b'][i % 3]); } },
  azulejo(o) { tubo(o, 9, 4, 3.2, 0, 5, '#c98b63', 2.6, 14); tubo(o, 9, 4, 2.6, 5, 11, '#c98b63', 0.9, 14); for (let i = 0; i < 4; i++) o.caja(6.4, -11 + i * 2.8, 8.4, -9 + i * 2.8, 0, 1.3, ['#1b3f8b', '#fdfcf7', '#f0c75a', '#2e8540'][i], 'liso', ['#1b3f8b', '#fdfcf7', '#f0c75a', '#2e8540'][i]); },
  maquina(o) { for (const v of [-7, -1]) tubo(o, 9.4, v, 1.8, 0, 5.4, '#9db4bd', 1.8, 12, '#7f959d'); const s = o.por('liso').tinte('#e0a11b'); s.barra([...o.en(7, 8), 0], [...o.en(7, 8), 9], 0.6); s.barra([...o.en(12, 8), 0], [...o.en(12, 8), 9], 0.6); s.barra([...o.en(6, 8), 9], [...o.en(13, 8), 9], 0.8); },
};

function taller(o, p, sitios) {
  const R = RAMOS[p.c ?? 0].id, F = FRENTE / 2, v = -FONDO / 2;
  o.suelo(-F, v, F, FONDO / 2, 0.14, '#b9a988');
  if (R === 'seda' || R === 'azulejo' || (R === 'conserva' && p.s % 2)) { // nave de ladrillo con dientes de sierra
    const alt = p.n === 3 ? 9 : 6, n = p.n === 1 ? 2 : 3, a = 17 / n, c = R === 'seda' ? '#c98b63' : R === 'azulejo' ? '#d6a377' : '#e6d3a8', s = o.por('liso');
    o.caja(-F, v + 1, -F + 17, v + 21, 0, alt, c, 'ladrillo', '#a98f6d'); o.caja(-F - 0.05, v + 0.8, -F + 17.05, v + 1, alt - 1.2, alt, R === 'azulejo' ? '#1b3f8b' : '#efe2c4');
    for (let i = 0; i < n; i++) {
      const u = -F + i * a, q = (x, y, h) => [...o.en(u + x, y), h];
      s.tinte('#8fb3bd').cuadro(q(0, v + 1, alt), q(0, v + 21, alt), q(0, v + 21, alt + 3), q(0, v + 1, alt + 3), o.n(-1, 0));
      s.tinte(TEJAS[p.s % 3]).cuadro(q(0, v + 1, alt + 3), q(a, v + 1, alt), q(a, v + 21, alt), q(0, v + 21, alt + 3), [...o.n(0.4, 0).slice(0, 2), 0.92]);
      s.tinte(c); for (const [y, d] of [[v + 1, -1], [v + 21, 1]]) for (const w of [q(0, y, alt), q(a, y, alt), q(0, y, alt + 3)]) s.vertice(...w, o.n(0, d));
    }
  } else tallerViejo(o, p);
  PATIOS[R](o, p);
  if (p.n > 1 || (R === 'azulejo' && p.s % 2)) chimenea(o, 10, 10, p.n === 3 ? 27 : 18);
}

function huerta(o, p, sitios) {
  const F = FRENTE / 2, H = (p.f ? FONDO_HUERTA : FONDO) / 2, c = p.c ?? 0, casa = p.s % 11 === 0;
  o.suelo(-F, -H, F, H, 0.1, '#8d7a4c');
  o.suelo(-F + 0.8, -H + 0.8, F - 0.8, H - 0.8, 0.2, '#ffffff', `cultivo${c}`, 1 / 8);
  if (casa) barraca(o, 0, -H + 9);
  if (c === 1) for (let u = -F + 3.5; u < F - 2; u += 5.4) for (let v = -H + 3.5; v < H - 2; v += 5.4) if (!casa || v > -H + 19) sitios.push({ k: 'naranjo', u, v, e: 2.7 + azar(u * 7 + v + p.s) * 0.5, naranjas: true });
}

function barraca(o, u, v) { // la casa de la huerta: paredes blancas y tejado de paja muy inclinado
  const s = o.por('liso'), a = 2.9, l = 5.2, h = 2.5, t = 7.6;
  o.suelo(u - 6, v - 7.5, u + 6, v + 7.5, 0.25, '#cdb588');
  o.caja(u - a, v - l, u + a, v + l, 0, h, '#f7f1e3', 'liso', null);
  s.tinte('#a8854f');
  const k = Math.hypot(t - h, a + 0.7);
  for (const q of [-1, 1]) {
    const f = [[u + q * (a + 0.7), v - l - 0.3], [u + q * (a + 0.7), v + l + 0.3], [u, v + l + 0.3], [u, v - l - 0.3]], g = q > 0 ? f : [f[1], f[0], f[3], f[2]], A = [h - 0.4, h - 0.4, t, t];
    s.cuadro(...g.map((x, i) => [...o.en(...x), A[i]]), [...o.n((q * (t - h)) / k, 0).slice(0, 2), (a + 0.7) / k]);
  }
  s.tinte('#f7f1e3');
  for (const q of [-1, 1]) { const y = v + q * l, t2 = q < 0 ? [u - a, u + a] : [u + a, u - a]; s.vertice(...o.en(t2[0], y), h, o.n(0, q)); s.vertice(...o.en(t2[1], y), h, o.n(0, q)); s.vertice(...o.en(u, y), t - 0.6, o.n(0, q)); }
  s.tinte('#3f6b86').cuadro([...o.en(u - 0.7, v - l - 0.06), 0.2], [...o.en(u + 0.7, v - l - 0.06), 0.2], [...o.en(u + 0.7, v - l - 0.06), 2.3], [...o.en(u - 0.7, v - l - 0.06), 2.3], o.n(0, -1));
}

function enObras(o, p) {
  const F = FRENTE / 2 - 1.5, plantas = p.obra === 1 ? 2 : p.obra === 2 ? 5 : 9, alto = Math.max(1, Math.round(plantas * Math.min(1, p.p + 0.25))), v0 = -FONDO / 2 + 0.5, v1 = v0 + 14;
  o.suelo(-FRENTE / 2, -FONDO / 2, FRENTE / 2, FONDO / 2, 0.14, '#b18f62');
  for (let k = 1; k <= alto; k++) o.caja(-F, v0, F, v1, k * PLANTA - 0.35, k * PLANTA, '#bdb7aa', 'liso', '#cfc9bb');
  for (const u of [-F + 0.4, -F / 3, F / 3, F - 0.4]) for (const v of [v0 + 0.4, v1 - 0.4]) o.caja(u - 0.35, v - 0.35, u + 0.35, v + 0.35, 0, alto * PLANTA, '#a9a294', 'liso', null);
  const h = alto * PLANTA + 13, s = o.por('liso').tinte('#e0a11b');
  s.barra([...o.en(F - 2, v1 + 3), 0], [...o.en(F - 2, v1 + 3), h], 0.9); s.barra([...o.en(F + 3, v1 + 3), h], [...o.en(-F, v1 + 3), h], 0.8);
}

/** Cada árbol, de su color: unos más secos, otros más oscuros. */
const verdor = (k) => new THREE.Color(0.86 + k * 0.3, 0.88 + ((k * 7) % 1) * 0.2, 0.78 + ((k * 13) % 1) * 0.3);

export class Edificios {
  /** Cambia los árboles entre los sencillos y los de hojas sueltas del modo realista. */
  frondoso(si) { this.fronda = si; if (si) { this.hojas ??= frondosos(); this.matFronda ??= matFronda(); } this.grupo.traverse((o) => { if (o.userData.clase) this.vestir(o); }); }

  vestir(m) { const c = m.userData.clase, F = this.fronda ? this.hojas[c] : null; m.userData.arbol = F ? [this.alcance > 2 ? F : this.hojas[`${c}-medio`] ?? F, this.hojas[`${c}-lejos`], this.hojas[`${c}-mota`]] : [this.modelos[c], this.modelos[`${c}-lejos`]]; m.geometry = m.userData.arbol[1]; m.material = F ? this.matFronda : this.matArbol; }

  constructor(modelos) {
    this.modelos = modelos; this.grupo = new THREE.Group(); this.cuadros = new Map(); this.sucios = new Set();
    const { textura, capa } = pila(matchMedia('(pointer: coarse)').matches ? 512 : 1024); this.capa = capa; this.textura = textura;
    this.mat = conDetalle(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 'obra', true, { capas: textura });
    this.matSolar = conDetalle(Object.assign(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), { defines: { SOLAR: 1 } }), 'obra', true, { capas: textura }); // la tierra de los solares, con el borde comido por la hierba
    this.matArbol = matHojas();
    this.matNave = new THREE.MeshLambertMaterial({ map: modelos.paleta });
    const o = new THREE.IcosahedronGeometry(0.05, 0), pos = [];
    for (let i = 0; i < 14; i++) { const a = i * 2.4, h = 0.42 + (i % 5) * 0.1; pos.push(o.clone().translate(Math.cos(a) * 0.42, h, Math.sin(a) * 0.42)); }
    this.frutas = new THREE.BufferGeometry(); // naranjas del árbol, todas en una pieza
    this.frutas.setAttribute('position', new THREE.Float32BufferAttribute(pos.flatMap((g) => [...g.attributes.position.array]), 3)); this.frutas.computeVertexNormals();
    this.matFruta = new THREE.MeshLambertMaterial({ color: '#f07f13' });
  }

  clave(p) { return `${Math.floor(p.x / LADO)},${Math.floor(p.y / LADO)}`; }

  ensuciar(p) { this.sucios.add(this.clave(p)); }

  /** Prepara todo de nuevo cuando cambian las calles. */
  repartir(red, extra) {
    this.red = red;
    const antes = this.lista ?? new Map();
    this.lista = new Map(); this.extra = new Map();
    for (const p of red.parcelas.values()) { const k = this.clave(p); if (!this.lista.has(k)) this.lista.set(k, []); this.lista.get(k).push(p); }
    for (const e of extra) { const k = this.clave(e); if (!this.extra.has(k)) this.extra.set(k, []); this.extra.get(k).push(e); }
    for (const k of new Set([...antes.keys(), ...this.lista.keys(), ...this.extra.keys()])) {
      const huella = `${(this.lista.get(k) ?? []).map((p) => p.id).join()}|${(this.extra.get(k) ?? []).length}`;
      const c = this.cuadros.get(k);
      if (!c || c.huella !== huella) { this.sucios.add(k); if (c) c.huella = huella; }
    }
  }

  /** Rehace unos pocos cuadros por fotograma, primero los cercanos. */
  poner(cerca, cuantos = 2) {
    if (!this.sucios.size) return;
    const orden = [...this.sucios].sort((a, b) => dist(a) - dist(b));
    function dist(k) { const [i, j] = k.split(',').map(Number); return Math.hypot((i + 0.5) * LADO - cerca.x, (j + 0.5) * LADO - cerca.y); }
    for (const k of orden.slice(0, cuantos)) { this.sucios.delete(k); this.rehacer(k); }
  }

  /** Pone todos los edificios de un cuadro en las capas que dé «por». */
  levantar(k, por, inst) {
    for (const p of this.lista.get(k) ?? []) {
      if (!p.z && !p.n) continue;
      const o = new Obra(p, por), sitios = []; o.sinPatio = [-12, -6, 0, 6, 12].some((u) => [9, 13.5].some((v) => this.red.que(...o.en(u, v)) === 2 || this.red.asfalto(...o.en(u, v), null, 2.6)));
      if (p.z !== 4 && (p.n || p.obra) && !p.f) { // el suelo de ciudad se come el campo que queda dentro de las manzanas, sin asomarse al agua
          const seco = [[-20, 40], [20, 40], [0, 26], [-20, 0], [20, 0]].every(([u, v]) => { const q = this.red.base[this.red.celda(...o.en(u, v))]; return !q || q === 4; });
          const a = seco ? 20 : FRENTE / 2, b = FONDO / 2 + (seco ? 27 : 6), s = o.por('suelto'); if (s !== NADA) s.tinte('#b0a07e').cuadro([...o.en(-a, -FONDO / 2), 0.07], [...o.en(a, -FONDO / 2), 0.07], [...o.en(a, b), 0.07], [...o.en(-a, b), 0.07], [0, 0, 1], [[-a, 0], [a, 0], [a, b + FONDO / 2], [-a, b + FONDO / 2]].map(([u, v]) => [u / a, v / (b + FONDO / 2)]));
        }
      if (p.obra && p.z !== 4) enObras(o, p);
      else if (p.obra) o.suelo(-FRENTE / 2 + 1, -10, FRENTE / 2 - 1, 10, 0.15, '#8a6a45');
      else if (p.n) {
        this.alzar(o, p, sitios); if (p.mo !== undefined) { const k = o.k; o.k = APRIETA; enReforma(o, p); o.k = k; }
      }
      if (p.n && !p.obra && !p.f && (p.z === 1 || p.z === 2 || p.z === 6)) for (let i = 0; i < 12; i++) { // detrás de las casas crece lo que nadie ha plantado
        const corro = i >> 2, u = (azar(p.s + corro * 3.1) - 0.5) * 34 + (azar(p.s + i * 2.3) - 0.5) * 9, v = FONDO / 2 + 3 + azar(p.s + corro * 5.7) * 30 + azar(p.s + i * 6.1) * 7; o.k = 1; const [x, y] = o.en(u, v), g = azar(p.s * 1.7 + i);
        if (azar(p.s + i * 8.3) > 0.72 || [[0, 0], [3, 0], [-3, 0], [0, 3], [0, -3]].some(([a, b]) => { const c = this.red.celda(x + a, y + b); return this.red.que(x + a, y + b) || (this.red.base[c] && this.red.base[c] !== 4); })) continue;
        (inst[g > 0.86 ? 'pino' : 'arbol'] ??= []).push([x, y, 0.05, g < 0.45 ? 1.7 + g * 2.4 : 4.5 + g * 4, g * 6.28]);
      }
      if (p.dano) o.suelo(-FRENTE / 2 - 2, -FONDO / 2 - 8, FRENTE / 2 + 2, FONDO / 2, 1.3, '#8c6b42');
      for (const s of sitios) { const [x, y] = o.en(s.u, s.v); (inst[s.k] ??= []).push([x, y, 0.1, s.e, p.r + (s.k.startsWith('nave') ? 0 : s.u * 3), s.naranjas]); }
    }
  }

  /** Boca de la chimenea de un taller, si la tiene. */
  boca(p) { const e = epoca(p); if (e > 1) return null; if (e === 1) return p.n > 1 ? [...new Obra(p, null).en(10, (p.n === 3 ? 13.4 : 10) * APRIETA), p.n === 3 ? 24 : 17] : null; return p.n > 1 || (RAMOS[p.c ?? 0].id === 'azulejo' && p.s % 2) ? [...new Obra(p, null).en(10, 10), p.n === 3 ? 27 : 18] : null; }

  /** Sitios de los que sale humo en una parcela. */
  bocas(p) { if (p.z === 3) { const b = this.boca(p); return b ? [b] : []; } const o = new Obra(p, null); o.k = aprieto(p); return (HUMO[p.sv]?.(p) ?? []).map(([u, v, h]) => [...o.en(u, v), h]); }

  /** El edificio terminado de una parcela. */
  alzar(o, p, sitios) {
    o.k = aprieto(p);
    if (p.z === 1) this.red.tramos.get(p.t)?.tipo === 4 && p.e ? fincaVieja(o, p, p.n) : p.n === 1 ? casas(o, p, sitios) : finca(o, p, p.n, sitios);
    const vieja = !epoca(p); // las de los 60 se dibujan aquí y las demás en trabajo.js
    if (p.z === 2) (vieja ? comercio : tiendas)(o, p, this.rotulos?.get(p.id));
    if (p.z === 3) (vieja ? taller : nave)(o, p, sitios);
    if (p.z === 6) (vieja ? oficinas : despachos)(o, p);
    if (p.z === 4) huerta(o, p, sitios);
    if (p.z === 5) PLANTAS[p.sv](o, p, sitios);
  }

  /** Un edificio suelto en el origen: para la vista previa del ratón y para las miniaturas del menú. «mat» cambia los materiales. */
  maqueta(como, mat = (m) => m) {
    const p = { x: 0, y: 0, r: 0, id: 1, s: 1, n: 1, e: 1, v: 0.5, ...como }, g = new THREE.Group(), capas = {}, sitios = [];
    const o = new Obra(p, (c) => (capas[c] ??= new Piezas())); this.alzar(o, p, sitios);
    const m = fundirCapas(capas, this.capa, mat(this.mat, 'obra')); if (m) g.add(m);
    for (const s of sitios) {
      const nave = s.k.startsWith('nave'), m = new THREE.Mesh(this.modelos[s.k], mat(nave ? this.matNave : this.matArbol, nave ? 'nave' : 'arbol'));
      m.position.set(s.u, 0.1, -s.v * o.k); m.rotation.y = nave ? 0 : s.u * 3; m.scale.setScalar(s.e); g.add(m);
    }
    return g;
  }

  /** El edificio medio transparente que acompaña al ratón, verdoso si cabe y rojo si no. */
  fantasma(sv, mal) {
    const k = `${sv}${mal ? '-mal' : ''}`; this.fantasmas ??= {}; this.matFantasma ??= {};
    return this.fantasmas[k] ??= this.maqueta({ z: 5, sv }, (m, c) => (this.matFantasma[`${c}${mal}`] ??= (() => {
      const f = new THREE.MeshLambertMaterial({ vertexColors: m.vertexColors, map: m.map, side: THREE.DoubleSide, transparent: true, opacity: 0.9, color: mal ? '#ff7d6c' : '#ffffff', emissive: mal ? '#5a0d05' : '#0a200c' });
      if (c === 'arbol') { const h = matHojas(); Object.assign(h, { transparent: true, opacity: 0.9 }); h.color.set(mal ? '#ff7d6c' : '#ffffff'); return h; }
      return c === 'nave' ? f : conDetalle(f, 'obra', true, { capas: this.textura });
    })()));
  }

  /** Balcones, barandillas y azoteas de un cuadro: solo existen mientras la cámara está cerca. */
  afinar(k, c) {
    const s = new Piezas(); this.levantar(k, (q) => (q === 'fino' ? s : NADA), {}); c.fino = true;
    if (!s.pos.length) return;
    const m = fundirCapas({ liso: s }, this.capa, this.mat); m.castShadow = (this.alcance ?? 1) > 1; m.receiveShadow = true; m.geometry.computeBoundingSphere(); m.name = 'fino'; c.g.add(m);
  }

  rehacer(k) {
    const viejo = this.cuadros.get(k);
    if (viejo) { this.grupo.remove(viejo.g); viejo.g.traverse((o) => { if (o.isInstancedMesh) o.dispose(); else o.geometry?.dispose(); }); }
    const g = new THREE.Group(), capas = {}, por = (c) => (c === 'fino' ? NADA : capas[c] ??= new Piezas()), inst = {};
    this.levantar(k, por, inst);
    for (const e of this.extra.get(k) ?? []) {
      if (e.k === 'chabola') chabola(new Obra(e, por), e);
      else (inst[e.k] ??= []).push([e.x, e.y, e.h, e.e, e.g]);
    }
    const solar = fundirCapas({ suelto: capas.suelto ?? new Piezas() }, this.capa, this.matSolar); delete capas.suelto; if (solar) { solar.receiveShadow = true; solar.geometry.computeBoundingSphere(); g.add(solar); }
    const todo = fundirCapas(capas, this.capa, this.mat); if (todo) { todo.castShadow = todo.receiveShadow = true; todo.geometry.computeBoundingSphere(); g.add(todo); }
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), e = new THREE.Vector3(), v = new THREE.Vector3();
    const siembra = (geo, mat, lista) => {
      const m = new THREE.InstancedMesh(geo, mat, lista.length);
      lista.forEach(([x, y, h, t, r], i) => m.setMatrixAt(i, M.compose(v.set(x, h, -y), q.setFromAxisAngle(Y, r), e.setScalar(t))));
      m.computeBoundingSphere(); m.castShadow = m.receiveShadow = true; g.add(m);
      return m;
    };
    // los árboles van en cuatro bloques por cuadro: así solo los de verdad cercanos llevan todas las hojas
    const [ci, cj] = k.split(',').map((n) => (Number(n) + 0.5) * LADO), bloques = Object.entries(inst).flatMap(([c, l]) => (c.startsWith('nave') || l.length < 40 ? [[c, l]] : [0, 1, 2, 3].map((b) => [c, l.filter((s) => (s[0] > ci ? 1 : 0) + (s[1] > cj ? 2 : 0) === b)]).filter(([, l]) => l.length)));
    for (const [c, l] of bloques) {
      const nave = c.startsWith('nave'), m = siembra(this.modelos[c], nave ? this.matNave : this.matArbol, l);
      if (!nave) { m.setColorAt(0, new THREE.Color('#fff')); l.forEach((s, i) => m.setColorAt(i, verdor(azar(s[0] * 0.13 + s[1] * 0.7)))); m.userData.arbol = [this.modelos[c], this.modelos[`${c}-lejos`]]; m.userData.clase = c; this.vestir(m); }
      const frutales = l.filter((s) => s[5]);
      if (frutales.length) { const m = siembra(this.frutas, this.matFruta, frutales); m.castShadow = false; m.userData.detalle = 900; }
    }
    this.cuadros.set(k, { g, huella: `${(this.lista.get(k) ?? []).map((p) => p.id).join()}|${(this.extra.get(k) ?? []).length}` });
    this.grupo.add(g);
  }

  /** Lo pequeño solo se dibuja en los cuadros cercanos a la cámara. */
  detalle(camara) {
    let mejor = null, cerca = Infinity;
    for (const [k, c] of this.cuadros) {
      const [i, j] = k.split(',').map(Number), d = Math.hypot((i + 0.5) * LADO - camara.x, (j + 0.5) * LADO + camara.z, camara.y) - LADO * 0.7, A = this.alcance ?? 1;
      for (const m of c.g.children) {
        if (m.userData.detalle) m.visible = d < m.userData.detalle * A;
        if (m.userData.arbol) { const g = m.userData.arbol, B = m.boundingSphere, d = Math.max(0, B.center.distanceTo(camara) - B.radius), k = d < (this.fronda ? (50 + 75 * A) : 330 * A) ? 0 : d < 260 + 340 * A || !g[2] ? 1 : 2; m.geometry = g[k]; m.userData.sombra = g[Math.min(k + 1, g[2] ? 2 : 1)]; } // de lejos, árboles de pocas piezas; para la sombra basta un escalón menos
      }
      if (d < 300 * A) { if (!c.fino && d < cerca) { cerca = d; mejor = [k, c]; } } else if (c.fino && d > 430 * A) { const m = c.g.getObjectByName('fino'); if (m) { c.g.remove(m); m.geometry.dispose(); } c.fino = false; }
    }
    if (mejor && !this.sucios.has(mejor[0])) this.afinar(...mejor); // como mucho uno por fotograma
  }

  /** Marcas de color sobre las parcelas mientras se pintan zonas. */
  verZonas(red, ver, soloHuerta) {
    if (this.zonas) { this.grupo.remove(this.zonas); this.zonas.geometry.dispose(); this.zonas.material.dispose(); this.zonas = null; }
    if (!ver) return;
    const s = new Piezas();
    for (const p of red.parcelas.values()) {
      if ((p.n || p.obra) && ver !== 'todo') continue;
      if (!p.z && !red.esMio(p.x, p.y)) continue;
      if (!p.z && !soloHuerta && (p.f || !red.tramos.get(p.t).tipo)) continue; // sin calle no se pinta
      const o = new Obra(p, () => s), F = FRENTE / 2 - 0.7, H = (p.f ? FONDO_HUERTA : FONDO) / 2 - 0.7;
      const celda = FRENTE / 3, filas = Math.round((H * 2) / celda), color = p.z ? COLOR_ZONA[p.z][(p.d ?? 1) - 1] : null;
      for (let i = 0; i < 3; i++) for (let j = 0; j < filas; j++) { // la cuadrícula: celdas de unos 8 metros
        const u = -FRENTE / 2 + i * celda + 0.35, v = -H + j * ((H * 2) / filas) + 0.35, a = celda - 0.7, b = (H * 2) / filas - 0.7;
        if (color) o.suelo(u, v, u + a, v + b, 0.55, color);
        else for (const [x, y, w, q] of [[u, v, a, 0.5], [u, v + b - 0.5, a, 0.5], [u, v, 0.5, b], [u + a - 0.5, v, 0.5, b]]) o.suelo(x, y, x + w, y + q, 0.5, '#ffffff');
      }
      if (p.z === 1 && BORDE_CLASE[p.e]) o.suelo(-5, -5, 5, 5, 0.75, BORDE_CLASE[p.e]);
    }
    if (!s.pos.length) return;
    this.zonas = s.malla(new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.72, side: THREE.DoubleSide }));
    this.grupo.add(this.zonas);
  }
}

/** Una casa hecha de un día para otro, con chapas y ladrillo suelto. */
function chabola(o, e) {
  const C = ['#b9a27c', '#c9b48e', '#a98f73', '#d1c3a4'], c = C[e.s % 4], a = 2.6 + azar(e.s) * 0.8, h = 2.3 + azar(e.s + 1) * 0.5, s = o.por('liso');
  o.suelo(-a - 1.4, -a - 1.4, a + 1.4, a + 1.4, 0.1, '#b89d72'); o.caja(-a, -2.2, a, 2.2, 0, h, c, 'liso', null);
  s.tinte(['#8f989b', '#a8674a', '#7f8a86'][e.s % 3]).cuadro([...o.en(-a - 0.4, -2.7), h + 0.1], [...o.en(a + 0.4, -2.7), h + 0.1], [...o.en(a + 0.4, 2.7), h + 0.8], [...o.en(-a - 0.4, 2.7), h + 0.8], [0, 0, 1]);
  o.caja(-0.5, -2.28, 0.5, -2.2, 0, 1.8, '#5a4632');
}

/** Sitios libres cerca de la sedera donde se levantan las chabolas. */
export function sitiosChabolas(red, cuantas) {
  if (!cuantas) return [];
  const [mx, my] = red.mapa.hitos.fabrica, l = [];
  for (let i = -26; i <= 26; i++) for (let j = -26; j <= 26; j++) {
    const n = (i + 26) * 53 + j + 26, x = mx + i * 9.5 + (azar(n) - 0.5) * 4, y = my + j * 9.5 + (azar(n + 0.5) - 0.5) * 4;
    if (!red.esMio(x, y) || [[0, 0], [-4, -4], [4, -4], [4, 4], [-4, 4]].some(([a, b]) => red.que(x + a, y + b))) continue;
    l.push({ k: 'chabola', x, y, r: azar(n + 0.2) * 6.28, s: n, d: Math.hypot(x - mx, y - my) + azar(n + 0.7) * 60 });
  }
  return l.sort((a, b) => a.d - b.d).slice(0, cuantas);
}

/** Árboles sueltos del campo: desaparecen donde se construye. */
export function arboleda(red) {
  const [mx, my] = red.mapa.casco, l = [];
  for (let i = 0; i < 620; i++) {
    const a = azar(i + 0.31) * 6.283, d = 60 + azar(i * 3 + 0.7) ** 0.7 * 1500, grupo = Math.floor(i / 4), x = mx + Math.cos(azar(grupo + 0.31) * 6.283) * (60 + azar(grupo * 3 + 0.7) ** 0.7 * 1500) + Math.cos(a) * d * 0.03, y = my + Math.sin(azar(grupo + 0.31) * 6.283) * (60 + azar(grupo * 3 + 0.7) ** 0.7 * 1500) + Math.sin(a) * d * 0.03;
    if ([[0, 0], [-4, 0], [4, 0], [0, 4], [0, -4]].some(([u, v]) => red.que(x + u, y + v))) continue;
    l.push({ k: ['arbol', 'pino', 'arbol', 'palmera', 'naranjo'][grupo % 5], x, y, h: 0, e: (grupo % 5 === 4 ? 3 : 5.5) + azar(i) * 3, g: i });
  }
  return l;
}

/** Altura aproximada de lo construido, para poner avisos encima. */
export const altura = (p) => (p.z === 5 ? 14 : p.z === 3 ? 14 : p.z === 6 ? [0, 16, 34, 62][p.n] : [0, 9, 21, 38][p.n]);
