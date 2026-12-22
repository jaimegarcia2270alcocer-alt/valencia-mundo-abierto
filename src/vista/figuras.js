// Personas y animales. Modelos propios hechos con anillos: cada figura tiene una versión fina para cerca y otra sencilla para lejos.
import * as THREE from 'three';

const COLOR = new THREE.Color(), rgb = (c) => { COLOR.set(c); return [COLOR.r, COLOR.g, COLOR.b]; };
const PIEL = ['#cf9f7c', '#c08c68', '#d9ae8e', '#a87350', '#7d5238'], PELO = ['#2a211b', '#3b2a1d', '#5d4126', '#8a6a3e', '#a7a29a'], BAJO = ['#3c4047', '#4a4640', '#2f3d55', '#6b5a45', '#54605a', '#7a4238'], PELAJE = ['#8a6238', '#3a332c', '#d8cdb8', '#a87a46', '#6d6a66'];
const TONO = { ropa: 1, bajo: 2, pelo: 3, piel: 4, pelaje: 5 }, BASE = { ropa: '#ffffff', bajo: BAJO[1], pelo: PELO[1], piel: PIEL[0], pelaje: PELAJE[0] };

/** Un cuerpo hecho de tubos. Cada punto sabe de qué color puede cambiar (tono) y qué articulación lo mueve (hueso: x, altura, rodilla, amplitud). */
class Cuerpo {
  constructor(lados) { this.lados = lados; this.pos = []; this.col = []; this.hueso = []; this.tono = []; this.idx = []; }

  /** anillos: [x, y, alto, radio, radio lateral]. eje «x» para lo tumbado, como el lomo de un perro. */
  tubo(anillos, c, hueso = [0, 0, 0, 0], eje = 'h', lados = this.lados) {
    const ini = this.pos.length / 3, k = rgb(BASE[c] ?? c), t = TONO[c] ?? 0, pon = (x, y, h) => { this.pos.push(x, h, -y); this.col.push(...k); this.hueso.push(...hueso); this.tono.push(t); };
    for (const [x, y, h, r, l = r] of anillos) for (let i = 0; i < lados; i++) { const a = ((i + 0.5) / lados) * 6.28319; if (eje === 'h') pon(x + Math.cos(a) * r, y + Math.sin(a) * l, h); else pon(x, y + Math.cos(a) * l, h + Math.sin(a) * r); }
    for (let j = 0; j < anillos.length - 1; j++) for (let i = 0; i < lados; i++) { const a = ini + j * lados + i, b = ini + j * lados + ((i + 1) % lados); this.idx.push(a, b, b + lados, a, b + lados, a + lados); }
    if (this.lados < 6 && c !== 'pelo' && c[0] !== '#') return this; // de lejos no hacen falta las tapas que quedan dentro
    const n = this.pos.length / 3, A = anillos[0], Z = anillos.at(-1), fin = ini + (anillos.length - 1) * lados; pon(A[0], A[1], A[2]); pon(Z[0], Z[1], Z[2]);
    for (let i = 0; i < lados; i++) { const s = (i + 1) % lados; this.idx.push(n, ini + s, ini + i, n + 1, fin + i, fin + s); }
    return this;
  }

  escala(e) { for (let i = 0; i < this.pos.length; i++) this.pos[i] *= e; for (let i = 0; i < this.hueso.length; i++) if (i % 4 < 3) this.hueso[i] *= e; return this; }

  geometria() {
    const g = new THREE.BufferGeometry(), at = (k, v, n) => g.setAttribute(k, new THREE.Float32BufferAttribute(v, n));
    at('position', this.pos, 3); at('color', this.col, 3); at('hueso', this.hueso, 4); at('tono', this.tono, 1); g.setIndex(this.idx); g.computeVertexNormals(); return g;
  }
}

/** Figuras: 0 hombre, 1 mujer con falda, 2 criatura, 3 señora con bolsas, 4 señor con gorra, 5 joven con mochila, 6 mujer con pantalón. */
export const TIPOS_GENTE = 7;
export function persona(k, fino = true) {
  const s = new Cuerpo(fino ? 9 : 5), cana = fino ? 7 : 4, mujer = k === 1 || k === 3 || k === 6, falda = k === 1 || k === 3, corta = k === 1 || k === 2 || k === 5, m = falda ? 0.24 : 0.5, f = (l) => (fino ? l : l.filter((_, i) => i % 2 === 0 || i === l.length - 1));
  for (const l of [-1, 1]) { // piernas y pies
    const y = l * 0.088, H = [0, 0.9, 0.48, l * m], pierna = falda ? 'piel' : 'bajo', g = falda ? 0.85 : 1.08;
    s.tubo(f([[0, y, 0.07, 0.04 * g], [-0.012, y, 0.26, 0.06 * g, 0.055 * g], [0, y, 0.47, 0.057 * g], ...(falda ? [[0, y, 0.58, 0.06], [0, y, 0.64, 0.055]] : [[0.005, y, 0.68, 0.078 * g], [0, y, 0.9, 0.088, 0.082]])]), pierna, H, 'h', cana);
    s.tubo(fino ? [[-0.075, y, 0.045, 0.03, 0.036], [0, y, 0.055, 0.052, 0.046], [0.1, y, 0.04, 0.036, 0.047], [0.17, y, 0.03, 0.018, 0.03]] : [[-0.07, y, 0.045, 0.045], [0.16, y, 0.035, 0.03]], k === 5 || k === 2 ? '#e6e2d8' : '#2a2320', H, 'x', fino ? 7 : 3);
  }
  if (falda) s.tubo(f([[0, 0, k === 3 ? 0.42 : 0.5, 0.165, 0.2], [0, 0, 0.6, 0.158, 0.192], [0, 0, 0.76, 0.14, 0.18], [0, 0, 0.88, 0.125, 0.165], [0, 0, 1.0, 0.09, 0.125]]), 'bajo');
  else s.tubo(f([[0, 0, 0.8, 0.1, 0.13], [0, 0, 0.88, 0.118, 0.168], [0, 0, k === 4 ? 0.9 : 0.98, 0.103, 0.145]]), 'bajo');
  const w = mujer ? 0.86 : 1; // tronco
  s.tubo(f([[0, 0, k === 4 ? 0.8 : 0.93, k === 4 ? 0.135 : 0.115 * w, mujer ? 0.14 : k === 4 ? 0.185 : 0.158], [0, 0, 1.06, 0.1 * w, mujer ? 0.115 : 0.15], [0.01, 0, 1.22, 0.125 * (mujer ? 1.04 : 1), 0.17 * w], [0, 0, 1.35, 0.114, 0.205 * w], [-0.005, 0, 1.425, 0.085, 0.165 * w], [0, 0, 1.475, 0.045, 0.055]]), 'ropa');
  for (const l of [-1, 1]) { // brazos: la manga y la mano
    const y0 = l * 0.198 * w, y = (q) => y0 + l * q, H = [0, 1.39, -1.13, -l * m * 0.75], manga = corta ? 'piel' : 'ropa';
    if (!fino) { s.tubo([[0, y(0.036), 0.8, 0.03], [0, y(0.025), 1.13, 0.04], [0, y(-0.02), 1.42, 0.045]], corta ? 'piel' : 'ropa', H, 'h', 3); if (k !== 3) continue; }
    else { s.tubo(f([[0, y(0.035), 0.86, 0.027], [0, y(0.03), 1, 0.036], [0, y(0.025), 1.13, 0.036]]), manga, H, 'h', fino ? 6 : 4); s.tubo(f([[0, y(0.025), 1.13, 0.042], [0, y(0.012), 1.26, 0.05], [0, y(-0.004), 1.36, 0.058], [0, y(-0.03), 1.425, 0.04]]), 'ropa', H, 'h', fino ? 6 : 4); }
    if (fino) s.tubo([[0.012, y(0.036), 0.765, 0.018, 0.012], [0.008, y(0.036), 0.81, 0.036, 0.02], [0, y(0.035), 0.87, 0.024]], 'piel', H, 'h', 6);
    if (k === 3) s.tubo([[0, y(0.05), 0.42, 0.13, 0.06], [0, y(0.05), 0.68, 0.14, 0.07], [0, y(0.04), 0.8, 0.02, 0.01]], l > 0 ? '#c97a35' : '#7a8f5a', H, 'h', 5);
  }
  s.tubo(f([[0, 0, 1.45, 0.044], [0.01, 0, 1.5, 0.042], [0.03, 0, 1.53, 0.055, 0.045], [0.022, 0, 1.58, 0.084, 0.068], [0.012, 0, 1.65, 0.096, 0.079], [0, 0, 1.72, 0.08, 0.068], [0, 0, 1.755, 0.03]]), 'piel');
  if (fino) s.tubo([[0.105, 0, 1.6, 0.008], [0.12, 0, 1.612, 0.014, 0.012], [0.106, 0, 1.655, 0.006]], 'piel', undefined, 'h', 5);
  // pelo: una cáscara un poco más atrás que la cara
  if (k === 1 || k === 6) s.tubo(f([[-0.07, 0, 1.4, 0.04, 0.075], [-0.06, 0, 1.5, 0.06, 0.09], [-0.04, 0, 1.62, 0.088, 0.096], [-0.02, 0, 1.71, 0.1, 0.09], [-0.012, 0, 1.775, 0.05, 0.045]]), 'pelo');
  else s.tubo(f([[-0.05, 0, 1.545, 0.045, 0.06], [-0.038, 0, 1.62, 0.08, 0.086], [-0.02, 0, 1.7, 0.098, 0.088], [-0.008, 0, 1.77, 0.05, 0.045]]), k === 3 ? '#b9b3aa' : 'pelo');
  if (k === 3 && fino) s.tubo([[-0.125, 0, 1.62, 0.02], [-0.13, 0, 1.66, 0.045], [-0.125, 0, 1.7, 0.02]], '#b9b3aa');
  if (k === 4) { s.tubo([[0.01, 0, 1.7, 0.118, 0.1], [0, 0, 1.745, 0.125, 0.112], [-0.01, 0, 1.79, 0.07, 0.065]], '#46423c'); if (fino) s.tubo([[0.08, 0, 1.695, 0.008, 0.07], [0.17, 0, 1.688, 0.006, 0.04]], '#3a3631', undefined, 'x'); }
  if (k === 5) s.tubo(f([[-0.17, 0, 1.0, 0.07, 0.11], [-0.185, 0, 1.12, 0.088, 0.13], [-0.175, 0, 1.32, 0.08, 0.12], [-0.15, 0, 1.4, 0.035, 0.07]]), '#b8473a');
  // la cabeza, un poco más baja y grande de lo que sale de los anillos
  { const n = s.pos.length; for (let i = 0; i < n; i += 3) { const h = s.pos[i + 1]; if (h > 1.5) { s.pos[i] *= 1.08; s.pos[i + 2] *= 1.08; s.pos[i + 1] = 1.462 + (h - 1.5) * 1.08; } else if (h > 1.44 && Math.abs(s.pos[i + 2]) < 0.1) s.pos[i + 1] = 1.44 + (h - 1.44) * 0.37; } }
  if (k === 2) { const n = s.pos.length; for (let i = 0; i < n; i += 3) if (s.pos[i + 1] > 1.44) { s.pos[i] *= 1.22; s.pos[i + 2] *= 1.22; s.pos[i + 1] = 1.44 + (s.pos[i + 1] - 1.44) * 1.16; } s.escala(0.68); }
  return s;
}

const pata = (s, x, y, alto, r, amp, c, medio = alto * 0.5) => s.tubo([[x, y, 0, r * 0.95], [x, y, alto * 0.12, r * 0.75], [x, y, medio, r * 0.8], [x, y, alto, r * 1.7]], c, [x, alto, medio, amp], 'h', 5);
/** Perro de paseo, con la correa hasta la mano de quien lo lleva (va un metro por delante). */
export function perro(correa = true) {
  const s = new Cuerpo(8), c = 'pelaje';
  s.tubo([[-0.33, 0, 0.44, 0.05], [-0.26, 0, 0.44, 0.095, 0.085], [-0.05, 0, 0.42, 0.09, 0.08], [0.16, 0, 0.42, 0.115, 0.095], [0.27, 0, 0.47, 0.085, 0.075], [0.36, 0, 0.58, 0.06]], c, undefined, 'x');
  s.tubo([[0.29, 0, 0.6, 0.055], [0.37, 0, 0.635, 0.078, 0.07], [0.45, 0, 0.615, 0.055, 0.05], [0.55, 0, 0.59, 0.034, 0.03]], c, undefined, 'x'); s.tubo([[0.545, 0, 0.6, 0.016], [0.57, 0, 0.6, 0.014]], '#1d1916', undefined, 'x', 5);
  for (const l of [-1, 1]) { s.tubo([[0.33, l * 0.075, 0.55, 0.03, 0.012], [0.33, l * 0.07, 0.62, 0.034, 0.016], [0.33, l * 0.045, 0.69, 0.016]], '#4a382a', undefined, 'h', 5); pata(s, 0.19, l * 0.06, 0.4, 0.028, l * 0.55, c); pata(s, -0.24, l * 0.06, 0.42, 0.028, -l * 0.55, c); }
  s.tubo([[-0.33, 0, 0.46, 0.026], [-0.42, 0, 0.56, 0.02], [-0.43, 0, 0.68, 0.01]], c, undefined, 'h', 5);
  if (correa) s.tubo([[-0.95, -0.52, 0.86, 0.006], [-0.35, -0.26, 0.6, 0.006], [0.27, -0.02, 0.6, 0.006]], '#8c2f22', undefined, 'x', 3);
  return s;
}
export function gato() {
  const s = new Cuerpo(7), c = 'pelaje'; s.tubo([[-0.04, 0, 0, 0.1, 0.085], [-0.05, 0, 0.09, 0.105, 0.085], [0, 0, 0.2, 0.07, 0.06], [0.03, 0, 0.27, 0.045]], c); s.tubo([[0.05, 0, 0.255, 0.03], [0.055, 0, 0.3, 0.056, 0.052], [0.045, 0, 0.35, 0.03]], c);
  for (const l of [-1, 1]) { s.tubo([[0.045, l * 0.033, 0.33, 0.016, 0.018], [0.045, l * 0.04, 0.385, 0.003]], c, undefined, 'h', 4); s.tubo([[0.075, l * 0.032, 0, 0.02], [0.05, l * 0.035, 0.18, 0.02]], c, undefined, 'h', 5); }
  s.tubo([[-0.16, 0.02, 0.025, 0.02], [-0.02, 0.13, 0.022, 0.018], [0.1, 0.12, 0.02, 0.01]], c, undefined, 'x', 5); return s;
}
/** Garza blanca, como las de los arrozales. */
export function garza() {
  const s = new Cuerpo(7), b = '#f3f1ea', p = '#3b3a34'; for (const l of [-1, 1]) s.tubo([[0, l * 0.04, 0, 0.011], [-0.01, l * 0.04, 0.45, 0.01]], p, undefined, 'h', 4);
  s.tubo([[-0.33, 0, 0.42, 0.015], [-0.2, 0, 0.47, 0.06, 0.055], [0, 0, 0.53, 0.1, 0.085], [0.13, 0, 0.58, 0.05]], b, undefined, 'x'); s.tubo([[0.1, 0, 0.56, 0.04], [0.19, 0, 0.68, 0.025], [0.12, 0, 0.8, 0.02], [0.15, 0, 0.9, 0.022], [0.17, 0, 0.94, 0.012]], b, undefined, 'h', 6); s.tubo([[0.14, 0, 0.91, 0.026], [0.2, 0, 0.91, 0.014], [0.34, 0, 0.895, 0.004]], '#d8a832', undefined, 'x', 5); return s;
}
export function gallina() {
  const s = new Cuerpo(7), c = 'pelaje'; for (const l of [-1, 1]) s.tubo([[0, l * 0.035, 0, 0.01], [0, l * 0.035, 0.13, 0.011]], '#d8a03a', undefined, 'h', 4);
  s.tubo([[-0.2, 0, 0.32, 0.03, 0.02], [-0.1, 0, 0.22, 0.085, 0.07], [0.02, 0, 0.2, 0.095, 0.08], [0.1, 0, 0.24, 0.05]], c, undefined, 'x'); s.tubo([[0.08, 0, 0.23, 0.045], [0.11, 0, 0.33, 0.03], [0.115, 0, 0.38, 0.032], [0.11, 0, 0.41, 0.012]], c, undefined, 'h', 6); s.tubo([[0.1, 0, 0.4, 0.022, 0.006], [0.1, 0, 0.44, 0.03, 0.005]], '#c8322a', undefined, 'h', 4); s.tubo([[0.13, 0, 0.375, 0.012], [0.175, 0, 0.365, 0.003]], '#e0a030', undefined, 'x', 4); return s;
}
export function caballo() {
  const s = new Cuerpo(9), c = '#6f4a30', k = '#2c1f17';
  s.tubo([[-0.72, 0, 1.18, 0.12], [-0.6, 0, 1.18, 0.23, 0.2], [-0.3, 0, 1.14, 0.25, 0.23], [0.1, 0, 1.12, 0.26, 0.23], [0.42, 0, 1.16, 0.24, 0.19], [0.58, 0, 1.24, 0.14, 0.12]], c, undefined, 'x');
  s.tubo([[0.5, 0, 1.12, 0.2, 0.12], [0.66, 0, 1.36, 0.16, 0.095], [0.8, 0, 1.6, 0.11, 0.075], [0.86, 0, 1.72, 0.05]], c); s.tubo([[0.74, 0, 1.7, 0.08, 0.07], [0.86, 0, 1.68, 0.11, 0.085], [1.02, 0, 1.55, 0.08, 0.062], [1.18, 0, 1.44, 0.062, 0.055], [1.22, 0, 1.42, 0.03]], c, undefined, 'x');
  s.tubo([[0.42, 0, 1.33, 0.04, 0.03], [0.56, 0, 1.52, 0.06, 0.028], [0.72, 0, 1.76, 0.05, 0.028]], k, undefined, 'h', 5); s.tubo([[-0.86, 0, 0.55, 0.03], [-0.84, 0, 0.85, 0.07, 0.06], [-0.74, 0, 1.24, 0.04]], k, undefined, 'h', 6);
  for (const l of [-1, 1]) { s.tubo([[0.8, l * 0.05, 1.74, 0.025, 0.02], [0.8, l * 0.06, 1.88, 0.004]], c, undefined, 'h', 4); pata(s, 0.4, l * 0.13, 1.02, 0.055, l * 0.32, c, 0.5); pata(s, -0.55, l * 0.13, 1.08, 0.06, -l * 0.32, c, 0.55); } return s;
}

/** Dobla una figura en una postura fija y la mete en otra pieza (gente sentada, la banda, el caballo del carro). */
export function posar(s, cuerpo, x, y, giro, { muslo = 0, rodilla = 0, brazo = 0, codo = 0.25, tronco = 0, alto = 0, paso = 0, ropa, bajo, pelo, pelaje } = {}) {
  const g = cuerpo.geometria(), P = g.attributes.position, N = g.attributes.normal, H = g.attributes.hueso, T = g.attributes.tono, C = g.attributes.color, tinte = [null, ropa && rgb(ropa), bajo && rgb(bajo), pelo && rgb(pelo), null, pelaje && rgb(pelaje)], cg = Math.cos(giro), sg = Math.sin(giro), v = (i) => {
    let [px, ph, pz, nx, nh, nz] = [P.getX(i), P.getY(i), P.getZ(i), N.getX(i), N.getY(i), N.getZ(i)]; const gira = (a, ox, oh) => { const c = Math.cos(a), d = Math.sin(a), dx = px - ox, dh = ph - oh; px = ox + dx * c - dh * d; ph = oh + dx * d + dh * c; [nx, nh] = [nx * c - nh * d, nx * d + nh * c]; };
    const [hx, hh, hk, am] = [H.getX(i), H.getY(i), H.getZ(i), H.getW(i)];
    if (am && hk > 0) { if (ph < hk) gira(-rodilla + (paso ? -Math.max(0, am) * paso : 0), hx, hk); gira(muslo + am * paso, hx, hh); } else if (am) { if (ph < -hk) gira(codo, hx, -hk); gira(brazo, hx, hh); }
    if (tronco && (hk < 0 || (!am && ph > 0.85))) gira(-tronco, 0, 0.92);
    s.color = tinte[T.getX(i)] ?? [C.getX(i), C.getY(i), C.getZ(i)]; const X = px, W = -pz; s.vertice(x + X * cg - W * sg, y + X * sg + W * cg, ph + alto, [nx * cg + nz * sg, nx * sg - nz * cg, nh]);
  };
  for (const i of g.index.array) v(i); return s;
}

const lista = (l) => l.map((c) => `vec3(${rgb(c).map((v) => v.toFixed(4)).join()})`).join(), DEF = (n, l) => `const vec3 ${n}[${l.length}] = vec3[${l.length}](${lista(l)});`;
/** Material que anda: caderas, rodillas, hombros y codos se mueven en la tarjeta gráfica. La ropa, el pelo y la piel cambian de una persona a otra. */
export function andante({ ritmo = 7, serie = false, quieto = false, doble = false } = {}) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: doble ? THREE.DoubleSide : THREE.FrontSide }); m.uniforms = { paso: { value: 0 } };
  m.onBeforeCompile = (s) => { s.uniforms.paso = m.uniforms.paso; s.vertexShader = s.vertexShader
    .replace('#include <common>', `#include <common>
      uniform float paso; attribute vec4 hueso; attribute float tono; ${serie ? 'attribute float serie;' : ''}
      ${DEF('PIEL', PIEL)} ${DEF('PELO', PELO)} ${DEF('BAJO', BAJO)} ${DEF('PELAJE', PELAJE)}
      float dado(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
      void gira(inout vec3 p, inout vec3 n, vec2 o, float a) { float c = cos(a), d = sin(a); vec2 q = p.xy - o; p.xy = o + vec2(q.x * c - q.y * d, q.x * d + q.y * c); n.xy = vec2(n.x * c - n.y * d, n.x * d + n.y * c); }`)
    .replace('#include <color_vertex>', `#include <color_vertex>
      { float id = ${serie ? 'serie' : 'float(gl_InstanceID)'}; int t = int(tono + .5), k = 0; if (t != 1) vColor.rgb = color.rgb;
        if (t == 2) vColor.rgb = BAJO[int(dado(id + 3.) * 5.99)]; else if (t == 3) vColor.rgb = PELO[int(dado(id + 5.) * 4.99)]; else if (t == 4) vColor.rgb = PIEL[int(pow(dado(id + 9.), 1.7) * 4.99)]; else if (t == 5) vColor.rgb = PELAJE[int(dado(id + 7.) * 4.99)]; }`)
    .replace('#include <beginnormal_vertex>', `vec3 objectNormal = normal, punto = position;
      { float id = ${serie ? 'serie' : 'float(gl_InstanceID)'}, f = paso * ${ritmo.toFixed(1)} + id * 2.4, a = hueso.w * ${quieto ? '.12 * sin(f * .2)' : 'sin(f)'}, h = step(.001, abs(hueso.w));
        if (h > .5 && hueso.z > 0.) { if (position.y < hueso.z) gira(punto, objectNormal, vec2(hueso.x, hueso.z), ${quieto ? '0.' : '-max(0., cos(f) * sign(hueso.w)) * abs(hueso.w) * 1.9 - .04'}); gira(punto, objectNormal, hueso.xy, a); }
        else if (h > .5) { if (position.y < -hueso.z) gira(punto, objectNormal, vec2(hueso.x, -hueso.z), ${quieto ? '.5 + .4 * sin(f * .23 + hueso.w * 9.)' : '.38'}); gira(punto, objectNormal, hueso.xy, a); }
        ${quieto ? '' : 'punto.y += abs(cos(f)) * .03;'} }`)
    .replace('#include <begin_vertex>', 'vec3 transformed = punto;'); };
  m.customProgramCacheKey = () => `andante${ritmo}${serie}${quieto}`; return m;
}
