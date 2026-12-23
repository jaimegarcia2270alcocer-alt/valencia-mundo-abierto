// Escenas de calle: terrazas, puestos, quioscos, ropa tendida, críos con un balón, llauradors, petanca, palomas y guirnaldas de fiesta.
// Como la gente, solo existen cerca de donde se mira. Todo son piezas repetidas: cada clase se dibuja de una vez.
import * as THREE from 'three';
import { Piezas } from './geometria.js';
import { TINTE } from './vida.js';
import { andante, caballo, gallina, garza, gato, persona, posar } from './figuras.js';
import { FONDO, FONDO_HUERTA, TIPOS, ZONA } from '../simulacion/red.js';

const azar = (n) => { const s = Math.sin(n * 91.17) * 43758.5453; return s - Math.floor(s); };
const RADIO = 380, ROPA = ['#2f4a6b', '#8c3b2c', '#c9b48e', '#3d4247', '#7f914a', '#b5533c', '#e2dccb', '#5f5a78'], LONA = ['#c8452f', '#2f6db0', '#e7e0cc', '#3f8a55', '#e0a030'];
const PELAJE = ['#c98a4a', '#3a332c', '#e8e0cf', '#8a7a68', '#b5633a'];
const caja = (s, x, y, a, b, h0, h1, c) => { const p = [[x - a, y - b], [x + a, y - b], [x + a, y + b], [x - a, y + b]]; s.tinte(c).paredes([p], h0, h1); s.tapa([p], h1); };
const cono = (s, x, y, r, h0, h1, c, n = 8) => { s.tinte(c); for (let i = 0; i < n; i++) { const a = (i / n) * 6.283, b = ((i + 1) / n) * 6.283, m = (a + b) / 2; s.cuadro([x + Math.cos(a) * r, y + Math.sin(a) * r, h0], [x + Math.cos(b) * r, y + Math.sin(b) * r, h0], [x, y, h1], [x, y, h1], [Math.cos(m) * 0.5, Math.sin(m) * 0.5, 0.75]); } };
const bola = (s, x, y, h, r, c) => { caja(s, x, y, r, r * 0.7, h - r * 0.7, h + r * 0.7, c); caja(s, x, y, r * 0.7, r, h - r * 0.7, h + r * 0.7, c); caja(s, x, y, r * 0.7, r * 0.7, h - r, h + r, c); };
const sentado = (s, x, y, d, ropa, pelo) => posar(s, persona(ropa === '#a8553c' ? 6 : 0, false), x, y, d > 0 ? 0 : Math.PI, { muslo: 1.45, rodilla: 1.4, brazo: 0.75, codo: 0.8, alto: -0.42, ropa, pelo, bajo: '#4a4640' });

const HACE = {
  terraza(s) { caja(s, 0, 0, 0.42, 0.42, 0.7, 0.75, '#e6e2d6'); caja(s, 0, 0, 0.04, 0.04, 0, 2.5, '#d9d4c6'); cono(s, 0, 0, 1.45, 2.15, 2.65, '#ffffff'); for (const d of [-1, 1]) { caja(s, d * 0.85, 0, 0.2, 0.2, 0.4, 0.46, '#8a6a44'); caja(s, d * 1.03, 0, 0.03, 0.2, 0.46, 0.9, '#8a6a44'); } sentado(s, -0.85, 0, 1, '#3f5f86', '#2f2620'); sentado(s, 0.85, 0, -1, '#a8553c', '#6b4a2c'); caja(s, 0.12, 0.1, 0.05, 0.05, 0.75, 0.9, '#d9a53a'); caja(s, -0.15, -0.1, 0.05, 0.05, 0.75, 0.9, '#d9a53a'); },
  puesto(s) { for (const x of [-1.5, 1.5]) for (const y of [-0.6, 0.6]) caja(s, x, y, 0.04, 0.04, 0, y < 0 ? 2.1 : 2.4, '#7a5a3a'); s.tinte('#ffffff').cuadro([-1.7, -0.95, 2.05], [1.7, -0.95, 2.05], [1.7, 0.75, 2.45], [-1.7, 0.75, 2.45], [0, -0.23, 0.97]); s.cuadro([-1.7, 0.75, 2.44], [1.7, 0.75, 2.44], [1.7, -0.95, 2.04], [-1.7, -0.95, 2.04], [0, 0, -1]); caja(s, 0, 0, 1.5, 0.5, 0, 0.75, '#8b6b45'); ['#ee8a1d', '#5f9a3a', '#c93b2b', '#e8c84a', '#ee8a1d'].forEach((c, i) => { caja(s, -1.2 + i * 0.6, 0, 0.26, 0.42, 0.75, 0.84, '#a9845a'); for (let k = 0; k < 6; k++) bola(s, -1.34 + i * 0.6 + (k % 2) * 0.26, -0.26 + (k >> 1) * 0.26, 0.92, 0.11, c); }); },
  quiosco(s) { caja(s, 0, 0, 1.15, 0.95, 0, 2.3, '#2f6b4a'); caja(s, 0, -0.97, 0.85, 0.02, 1, 2, '#1d2520'); caja(s, 0, -1.15, 0.95, 0.2, 0.9, 1, '#3d8a60'); caja(s, 0, 0, 1.4, 1.2, 2.3, 2.45, '#e6dcc0'); cono(s, 0, 0, 1.2, 2.45, 3.2, '#2f6b4a'); for (let i = 0; i < 6; i++) caja(s, -0.75 + i * 0.3, -1.18, 0.12, 0.04, 1.02, 1.32, ['#f0ead8', '#d8402c', '#f0ead8', '#e8c040', '#5a8ac0', '#f0ead8'][i]); caja(s, 1.18, 0, 0.02, 0.6, 0.8, 1.9, '#f0ead8'); },
  tendedero(s) { for (const x of [-2.6, 2.6]) { caja(s, x, 0, 0.05, 0.05, 0, 2.1, '#6d6a62'); caja(s, x, 0, 0.05, 0.5, 2.02, 2.08, '#6d6a62'); } const c = ['#f4f1e6', '#f4f1e6', '#8fb3d0', '#d9705a', '#f4f1e6', '#e8c86a', '#f4f1e6']; for (const y of [-0.4, 0.4]) { s.tinte('#cfcabb').barra([-2.6, y, 2.05], [2.6, y, 2.05], 0.025); c.forEach((t, i) => { if ((i + (y > 0 ? 1 : 0)) % 5 === 3) return; const a = -2.4 + i * 0.7, l = i % 3 ? 0.7 : 1.25; caja(s, a + 0.28, y, 0.28, 0.015, 2.03 - l, 2.03, t); }); } },
  llaurador(s) { posar(s, persona(0), 0, 0, 0, { tronco: 0.95, brazo: 0.15, codo: 0.35, bajo: '#4e5a6a' }); caja(s, 0.66, 0, 0.2, 0.2, 1.27, 1.3, '#dcc07a'); caja(s, 0.68, 0, 0.1, 0.1, 1.3, 1.38, '#dcc07a'); s.tinte('#7a5a3a').barra([0.35, 0, 0.95], [1.15, 0, 0.08], 0.045); caja(s, 1.18, 0, 0.05, 0.12, 0, 0.12, '#565a5c'); caja(s, -0.9, 0.7, 0.32, 0.22, 0, 0.3, '#a9845a'); for (let k = 0; k < 4; k++) bola(s, -1.05 + k * 0.1, 0.6 + (k % 2) * 0.2, 0.34, 0.09, '#ffa030'); },
  carro(s) { caja(s, 0, 0, 1.3, 0.7, 0.8, 0.9, '#8a6540'); for (const y of [-0.7, 0.7]) { caja(s, 0, y, 1.3, 0.04, 0.9, 1.3, '#9a734a'); for (let i = 0; i < 8; i++) { const a = i * 0.785; s.tinte('#5d432a').barra([Math.cos(a) * 0.6, y * 1.2, 0.6 + Math.sin(a) * 0.6], [Math.cos(a + 0.785) * 0.6, y * 1.2, 0.6 + Math.sin(a + 0.785) * 0.6], 0.09); if (i % 2) s.barra([0, y * 1.2, 0.6], [Math.cos(a) * 0.6, y * 1.2, 0.6 + Math.sin(a) * 0.6], 0.05); } } for (let k = 0; k < 15; k++) bola(s, -1 + (k % 5) * 0.5, -0.4 + Math.floor(k / 5) * 0.4, 1.12, 0.2, k % 4 ? '#ee8a1d' : '#5f9a3a'); s.tinte('#7a5a3a').barra([1.3, -0.4, 0.9], [3, -0.4, 1], 0.07); s.barra([1.3, 0.4, 0.9], [3, 0.4, 1], 0.07); posar(s, caballo(), 2.7, 0, 0, { paso: 0.9 }); },
  tractor(s) { caja(s, 0.75, 0, 0.85, 0.35, 0.7, 1.35, '#ffffff'); caja(s, -0.45, 0, 0.45, 0.55, 0.6, 1.05, '#ffffff'); caja(s, -0.5, 0, 0.2, 0.25, 1.05, 1.25, '#2b2a27'); caja(s, 1.2, 0.2, 0.05, 0.05, 1.35, 2, '#3a3a38'); for (const y of [-0.75, 0.75]) { for (let i = 0; i < 8; i++) { const a = i * 0.785; s.tinte('#242321').barra([-0.5 + Math.cos(a) * 0.62, y, 0.72 + Math.sin(a) * 0.62], [-0.5 + Math.cos(a + 0.785) * 0.62, y, 0.72 + Math.sin(a + 0.785) * 0.62], 0.3); } caja(s, -0.5, y, 0.3, 0.08, 0.42, 1, '#d8b23a'); caja(s, 1.2, y * 0.72, 0.36, 0.1, 0, 0.72, '#242321'); } caja(s, -0.45, 0, 0.14, 0.19, 1.25, 1.85, '#4a6488'); caja(s, -0.45, 0, 0.1, 0.1, 1.87, 2.1, '#b98662'); caja(s, -0.45, 0, 0.22, 0.22, 2.1, 2.14, '#dcc07a'); caja(s, -2.6, 0, 1.2, 0.8, 0.6, 1.1, '#8a6540'); for (let k = 0; k < 15; k++) bola(s, -3.5 + (k % 5) * 0.45, -0.45 + Math.floor(k / 5) * 0.45, 1.2, 0.22, '#ee8a1d'); },
  petanca(s) { caja(s, 0, 0, 3.2, 1.3, 0.02, 0.06, '#d8c08e'); for (const y of [-1.35, 1.35]) caja(s, 0, y, 3.25, 0.06, 0, 0.16, '#8a6540'); [[1.4, 0.3], [1.9, -0.2], [2.2, 0.5], [1.7, 0.1], [2.4, -0.4]].forEach(([x, y], i) => bola(s, x, y, 0.14, 0.08, i ? '#8f979c' : '#d8402c')); },
  papelera(s) { for (const y of [-0.7, 0.7]) caja(s, 0, y, 0.22, 0.05, 0, 0.42, '#3b4a40'); caja(s, 0, 0, 0.24, 0.95, 0.42, 0.48, '#8a6540'); caja(s, 0.24, 0, 0.03, 0.95, 0.55, 0.9, '#8a6540'); caja(s, 0, 1.6, 0.2, 0.2, 0.25, 0.95, '#3f7a55'); },
  // cine de verano: una sábana entre dos palos, tres filas de sillas y el proyector
  pantalla(s) { for (const x of [-5.2, 5.2]) caja(s, x, 6, 0.12, 0.12, 0, 6.2, '#6a4a30'); caja(s, 0, 6, 5.1, 0.04, 1.4, 6, '#f6f3ea'); caja(s, 0, 6, 5.2, 0.07, 5.95, 6.1, '#6a4a30'); caja(s, 0, 5.94, 4.6, 0.02, 1.8, 5.6, '#8f979c'); caja(s, -1.4, 5.9, 0.5, 0.02, 1.8, 3.9, '#3a3c40'); caja(s, 1.2, 5.9, 0.45, 0.02, 1.8, 3.6, '#4a4c50'); for (let f = 0; f < 3; f++) for (let i = 0; i < 7; i++) { const x = -4.2 + i * 1.4, y = 1 - f * 2; caja(s, x, y, 0.22, 0.2, 0.4, 0.46, '#8a6a44'); caja(s, x, y - 0.2, 0.22, 0.03, 0.46, 0.92, '#8a6a44'); for (const u of [-0.18, 0.18]) caja(s, x + u, y, 0.02, 0.18, 0, 0.4, '#5d432a'); } caja(s, 0, -6, 0.5, 0.4, 0, 1, '#7a5a3a'); caja(s, 0, -5.9, 0.22, 0.35, 1, 1.4, '#2b2b2b'); },
  fuente(s) { caja(s, 0, 0, 0.32, 0.32, 0, 0.12, '#b9ad94'); caja(s, 0, 0, 0.2, 0.2, 0.12, 1.15, '#2f5d4a'); caja(s, 0, 0, 0.27, 0.27, 1.1, 1.2, '#264c3c'); bola(s, 0, 0, 1.3, 0.13, '#264c3c'); caja(s, 0.27, 0, 0.09, 0.03, 0.85, 0.91, '#c9a24a'); caja(s, 0.42, 0, 0.26, 0.24, 0, 0.3, '#a89c84'); caja(s, 0.42, 0, 0.2, 0.18, 0.3, 0.32, '#7fb6c9'); },
  balon(s) { bola(s, 0, 0, 0.14, 0.14, '#f4f1e6'); },
  porteria(s) { for (const x of [-1.6, 1.6]) { caja(s, x, 0, 0.22, 0.16, 0, 0.3, '#7d5a3a'); caja(s, x, 0, 0.16, 0.12, 0.3, 0.42, '#a8553c'); } },
  // de lado a lado de la calle: bombillas de colores y banderines de papel
  guirnalda(s) { const c = ['#ffd45a', '#ff6a4a', '#6ac0ff', '#8ae07a', '#ff9ad0']; const h = (t) => 6.6 - Math.sin(t * Math.PI) * 1.3; for (let i = 0; i < 16; i++) { const a = i / 16, b = (i + 1) / 16; s.tinte('#3a3a38').barra([0, a - 0.5, h(a)], [0, b - 0.5, h(b)], 0.035); } for (let i = 0; i < 24; i++) { const t = (i + 0.5) / 24, y = t - 0.5, H = h(t); s.tinte(c[i % 5]); for (const n of [-1, 1]) s.cuadro([0, y - 0.016, H], [0, y + 0.016, H], [0, y, H - 0.55], [0, y, H - 0.55], [n, 0, 0.2]); } },
  maceta(s) { caja(s, 0, 0, 0.75, 0.32, 0, 0.55, '#b8663f'); caja(s, 0, 0, 0.8, 0.37, 0.5, 0.6, '#9c5231'); caja(s, 0, 0, 0.68, 0.28, 0.6, 0.85, '#4f8a35'); ['#e0402c', '#f0c030', '#e878a8', '#f4f1e6', '#e0402c'].forEach((c, i) => bola(s, -0.52 + i * 0.26, i % 2 ? 0.12 : -0.1, 0.95, 0.15, c)); },
  // tres músicos: bombo, tuba y clarinete
  banda(s) { for (let i = 0; i < 3; i++) { const x = (i - 1) * 1.15, d = -0.35; posar(s, persona(4), x, 0, -Math.PI / 2, { brazo: 0.7, codo: 1.1, paso: i === 1 ? -0.7 : 0.7, ropa: '#2a3f6e', bajo: '#26262c' }); if (i === 0) { caja(s, x, d, 0.42, 0.16, 0.72, 1.4, '#f0ead8'); caja(s, x, d, 0.45, 0.05, 0.7, 1.42, '#b03a2c'); } else if (i === 1) { caja(s, x + 0.05, d + 0.1, 0.22, 0.14, 0.85, 1.5, '#d8a832'); s.tinte('#d8a832').barra([x + 0.15, d + 0.1, 1.4], [x + 0.25, d, 2.05], 0.3); caja(s, x + 0.25, d, 0.3, 0.3, 1.98, 2.1, '#f0c850'); } else s.tinte('#1c1a18').barra([x, -0.12, 1.55], [x, -0.55, 1.05], 0.06); } },
  // una falla de barrio: pedestal, figuras de cartón y remate. Diseño propio
  falla(s) { caja(s, 0, 0, 2.6, 2.6, 0, 0.9, '#f0e6cf'); caja(s, 0, 0, 1.9, 1.9, 0.9, 2.2, '#2f8f9d'); for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.785, x = Math.cos(a) * 2.2, y = Math.sin(a) * 2.2, c = ['#e0503a', '#f0b432', '#7a4fa0', '#4fa05a'][i]; caja(s, x, y, 0.4, 0.4, 0.9, 2.3, c); bola(s, x, y, 2.65, 0.42, '#f0c39a'); caja(s, x, y, 0.5, 0.5, 2.95, 3.12, ['#3a2a1e', '#2f4a8c', '#c8452f', '#3a2a1e'][i]); } caja(s, 0, 0, 0.9, 0.7, 2.2, 5, '#e0503a'); for (const y of [-1, 1]) s.tinte('#f0b432').barra([0, y * 0.7, 4.6], [0.5, y * 1.9, 5.9], 0.45); bola(s, 0, 0, 5.8, 0.95, '#f0c39a'); caja(s, 0.85, 0, 0.25, 0.18, 5.6, 5.9, '#e08a6a'); for (const y of [-0.35, 0.35]) caja(s, 0.9, y, 0.08, 0.12, 6, 6.25, '#26221f'); caja(s, 0, 0, 1.25, 1.25, 6.5, 6.65, '#26304a'); caja(s, 0, 0, 0.7, 0.7, 6.65, 7.9, '#26304a'); caja(s, 0, 0, 0.73, 0.73, 6.7, 6.95, '#f0b432'); },
  fuego(s) { caja(s, 0, 0, 2.3, 2.3, 0, 0.5, '#2a1a12'); for (let i = 0; i < 34; i++) { const a = i * 2.4, r = Math.sqrt(i / 34) * 2.4, alto = (8.5 - r * 2.3) * (0.6 + azar(i) * 0.55), C = i < 9 ? '#ffd98a' : i % 3 ? '#ff8a1c' : '#e8420c'; cono(s, Math.cos(a) * r, Math.sin(a) * r, 0.42 + azar(i + 40) * 0.4, 0.2, alto, C, 4); } for (let i = 0; i < 16; i++) { const a = i * 2.1, r = azar(i + 70) * 2.6; caja(s, Math.cos(a) * r, Math.sin(a) * r, 0.05, 0.05, 6 + azar(i + 90) * 6, 6.12 + azar(i + 90) * 6, '#ffb040'); } },
  gato(s) { posar(s, gato(), 0, 0, 0, { pelaje: '#ffffff' }); },
  garza(s) { posar(s, garza(), 0, 0, 0); },
  gallina(s) { posar(s, gallina(), 0, 0, 0, { pelaje: '#ffffff' }); },
  paloma(s) { caja(s, 0, 0, 0.2, 0.07, -0.05, 0.07, '#8d959c'); caja(s, 0.24, 0, 0.06, 0.05, 0, 0.1, '#6f7a86'); s.tinte('#b4bac0'); for (const l of [-1, 1]) for (const n of [-1, 1]) s.cuadro([-0.12, l * 0.06, 0.05], [0.12, l * 0.06, 0.05], [0.02, l * 0.52, 0.05], [-0.14, l * 0.5, 0.05], [0, 0, n]); },
};
const CUPO = { terraza: 130, puesto: 36, quiosco: 18, tendedero: 60, llaurador: 70, carro: 14, tractor: 14, petanca: 12, papelera: 90, pantalla: 3, fuente: 14, balon: 14, porteria: 28, guirnalda: 90, maceta: 120, banda: 10, falla: 24, fuego: 24, paloma: 54, gato: 40, garza: 60, gallina: 60 };

/** Fuegos artificiales: diez carcasas de cien chispas que calcula la tarjeta gráfica. */
export class Castillo {
  constructor() {
    const n = 1000, pos = new Float32Array(n * 3), dato = new Float32Array(n * 2), g = new THREE.BufferGeometry();
    for (let i = 0; i < n; i++) { const u = azar(i) * 2 - 1, a = azar(i + 5000) * 6.283, r = Math.sqrt(1 - u * u); pos.set([Math.cos(a) * r, u, Math.sin(a) * r], i * 3); dato.set([Math.floor(i / 100), azar(i + 9000)], i * 2); }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('dato', new THREE.BufferAttribute(dato, 2));
    this.u = { t: { value: 0 }, donde: { value: new THREE.Vector3() }, pix: { value: 1 } };
    this.malla = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `attribute vec2 dato; uniform float t, pix; uniform vec3 donde; varying vec3 c; float az(float n) { return fract(sin(n * 91.7) * 43758.5); }
        void main() { float ciclo = t / 3.4 + dato.x * .37, k = floor(ciclo), f = fract(ciclo) * 3.4, s = k * 13. + dato.x * 7.; vec3 o = donde + vec3((az(s) - .5) * 170., 62. + az(s + 1.) * 45., (az(s + 2.) - .5) * 170.);
          float sube = min(f / .9, 1.), e = max(f - .9, 0.); vec3 p = mix(vec3(o.x, 5., o.z), o, 1. - (1. - sube) * (1. - sube)); if (e > 0.) p += position * (34. + az(s + 3.) * 16.) * (1. - exp(-e * 2.2)) * (.8 + dato.y * .3) - vec3(0., e * e * 4.5, 0.); else p.y -= dato.y * 5.;
          float vida = e > 0. ? pow(max(0., 1. - e / 2.5), 1.4) : step(.85, dato.y) * .8; vec3 tono = .55 + .45 * cos(6.283 * (az(s + 4.) + vec3(0., .33, .67))); c = mix(vec3(1., .93, .75), tono, min(1., .35 + e)) * vida * (e > 1.2 ? .55 + .45 * sin(t * 40. + dato.y * 60.) : 1.);
          vec4 v = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * v; gl_PointSize = clamp(pix * 2600. / -v.z, 3., 15.); }`,
      fragmentShader: 'varying vec3 c; void main() { float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(c * (smoothstep(1., .0, d) * 1.2 + smoothstep(.45, .0, d) * 2.), 1.); }' }));
    this.malla.frustumCulled = false; this.malla.visible = false;
  }

  /** Solo de noche y en fiestas, sobre la iglesia de Patraix. */
  mover(P, dt, oscuro) { const m = P.luna() % 12, si = oscuro > 0.6 && P.pob > 200 && ((P.fiestas.includes('fallas') && m === 2) || (m === 11 && P.semana % 4 === 3) || P.luna() - P.ultimaVerbena < 1); this.malla.visible = si; if (si) { this.u.t.value = (this.u.t.value + dt) % 3400; const [x, y] = P.red.mapa.casco; this.u.donde.value.set(x, 0, -y); } }
}

export class Escenas {
  constructor() {
    this.castillo = new Castillo(); this.grupo = new THREE.Group(); this.cuanta = 1; this.reloj = { value: 0 }; this.m = {}; this.crios = []; this.bandadas = []; this.campos = [];
    const mueve = (cuerpo) => { const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); m.onBeforeCompile = (s) => { s.uniforms.paso = this.reloj; s.vertexShader = s.vertexShader.replace(...TINTE).replace('#include <common>', '#include <common>\nuniform float paso;').replace('#include <begin_vertex>', `#include <begin_vertex>\nfloat yo = float(gl_InstanceID);\n${cuerpo}`); }; m.customProgramCacheKey = () => cuerpo; return m; }, normal = mueve('');
    const especial = {
      tendedero: mueve('float cae = max(0., 2.03 - position.y) * step(abs(position.x), 2.5) * step(.2, abs(position.z)); transformed.z += sin(paso * 2.1 + position.x * 1.7 + yo) * .16 * cae;'),
      llaurador: mueve('float sube = max(0., position.y - .6) * step(-.6, position.x); float g = (sin(paso * 2.6 + yo * 1.9) * .5 + .5) * .32; transformed.x -= sube * g; transformed.y += sube * g * .5;'),
      guirnalda: mueve('transformed.x += sin(paso * 1.6 + position.z * 9. + yo) * .05 * (7. - position.y);'),
      fuego: (() => { const m = mueve('float su = position.y / 9.; transformed.x += sin(paso * 9. + position.y * 1.3 + position.z * 3. + yo) * .5 * su; transformed.z += cos(paso * 7.3 + position.y * 1.1 + position.x * 3.) * .5 * su; transformed.y *= .8 + .25 * sin(paso * 11. + position.x * 4. + yo);'); m.emissive.set('#ff6a10'); m.emissiveIntensity = 0.9; return m; })(),
      paloma: mueve('transformed.y += abs(position.z) * sin(paso * 17. + yo * 2.3) * .9;'),
    };
    const crea = (k, s, n, mat) => { const m = new THREE.InstancedMesh(s.malla(mat).geometry, mat, n); m.count = 0; m.frustumCulled = false; m.receiveShadow = true; m.setColorAt(0, new THREE.Color('#fff')); this.m[k] = m; this.grupo.add(m); };
    for (const [k, f] of Object.entries(HACE)) { const s = new Piezas(); f(s); crea(k, s, CUPO[k], especial[k] ?? normal); }
    const viva = (k, g, n, mat) => { mat.uniforms.paso = this.reloj; const m = new THREE.InstancedMesh(g, mat, n); m.count = 0; m.frustumCulled = false; m.receiveShadow = true; m.setColorAt(0, new THREE.Color('#fff')); this.m[k] = m; this.grupo.add(m); };
    viva('crio', persona(2).geometria(), 70, andante({ ritmo: 11 })); viva('viejo', persona(4).geometria(), 260, andante({ quieto: true }));
  }

  repartir(P, x, y) {
    const { red } = P, M = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), e = new THREE.Vector3(), C = new THREE.Color(), n = Object.fromEntries(Object.keys(this.m).map((k) => [k, 0]));
    const pon = (k, px, py, giro, color = '#fff', ancho = 1, h = 0.16) => { if (n[k] >= this.m[k].instanceMatrix.count * Math.max(0.35, Math.min(1, this.cuanta))) return -1; this.m[k].setMatrixAt(n[k], M.compose(v.set(px, h, -py), q.setFromAxisAngle(Y, giro), e.set(1, 1, ancho))); this.m[k].setColorAt(n[k], C.set(color)); return n[k]++; };
    const mes = P.luna() % 12, anyo = P.anyo(), frio = mes === 11 || mes < 2, fiesta = (P.fiestas.includes('fallas') && (mes === 1 || mes === 2)) || mes === 11 || P.luna() - P.ultimaVerbena < 2;
    const plantada = P.fiestas.includes('fallas') && mes === 2, arde = plantada && P.semana % 4 === 3; let fallas = 0;
    const planta = (fx, fy, g, id) => { if (fallas++ > 20) return; pon(arde ? 'fuego' : 'falla', fx, fy, g - Math.PI / 2); for (let i = 0; i < 9; i++) { const b = i * 0.7 + azar(id + i) * 0.4, r = arde ? 7 : 4.4; pon('viejo', fx + Math.cos(b) * r, fy + Math.sin(b) * r, b + Math.PI, ROPA[(i + id) % 8]); } };
    this.crios = []; this.bandadas = []; this.campos = []; const cerca = [], construidas = new Map();
    for (const p of red.parcelas.values()) if (Math.abs(p.x - x) < RADIO && Math.abs(p.y - y) < RADIO) { cerca.push(p); if (p.n && p.z !== ZONA.HUERTA) construidas.set(p.t, (construidas.get(p.t) ?? 0) + 1); }
    cerca.sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y));
    for (const p of cerca) {
      const c = Math.cos(p.r), s = Math.sin(p.r), en = (u, w) => [p.x + u * c - w * s, p.y + u * s + w * c], a = (i) => azar(p.id * 3.7 + i), t = red.tramos.get(p.t), frente = -FONDO / 2;
      if (!t || p.obra) continue;
      const act = P.recados.act, deja = act?.p === p.id && act.id === 'cine' ? 'pantalla' : P.recados.huellas[p.id]; // lo que queda de un recado cumplido
      if (deja && !p.dano) {
        const solar = !p.z && !p.n;
        if (deja === 'pantalla' || deja === 'petanca') { if (solar) { pon(deja, ...en(0, 0), p.r, '#fff', 1, 0.16); if (deja === 'pantalla') for (let i = 0; i < 12; i++) pon('viejo', ...en(-4.2 + (i % 6) * 1.6, -7.6 - Math.floor(i / 6) * 1.3), p.r + Math.PI / 2, ROPA[i % 8]); } }
        else pon(deja, ...en(deja === 'terraza' ? -4 : 0, frente - (deja === 'papelera' ? 1.7 : 0.9)), p.r + (deja === 'papelera' ? Math.PI / 2 : 0), deja === 'terraza' ? LONA[0] : '#fff');
        if (deja === 'terraza') pon('terraza', ...en(4, frente - 0.9), p.r, LONA[2]); if (p.z !== ZONA.HUERTA) continue;
      }
      if (p.z === ZONA.COMERCIO && p.n && !p.dano) {
        if (a(1) < (frio ? 0.25 : 0.55)) { const lona = LONA[Math.floor(a(2) * 5)], k = 2 + Math.floor(a(3) * 3); for (let i = 0; i < k; i++) pon('terraza', ...en(-8 + i * 4.2, frente - 0.85), p.r, lona); }
        else if (a(1) < 0.8) pon('puesto', ...en(-4 + a(4) * 8, frente - 0.5), p.r, LONA[Math.floor(a(5) * 5)]);
        if (P.leyes.cuidado && a(16) < P.leyes.cuidado * 0.07) pon('banda', ...en(-10, frente - 1), p.r); else if (P.leyes.cuidado) pon('maceta', ...en(-11.5, frente - 0.5), p.r);
        if (a(6) < 0.16) pon('quiosco', ...en(9.5, frente - 0.9), p.r);
      } else if (p.z === ZONA.VIVIENDA && p.n && !p.dano) {
        if (p.n === 1 && a(1) < 0.4) pon('tendedero', ...en(-5 + a(2) * 10, 10.5), p.r + (a(3) - 0.5) * 0.3);
        if (p.n < 3 && a(24) < 0.12) pon('gato', ...en(-10 + a(25) * 20, frente - 0.7 + a(26)), a(27) * 6.3, PELAJE[Math.floor(a(28) * 5)]);
        if (t.tipo && a(4) < 0.3) pon('papelera', ...en(-9 + a(5) * 18, frente - 1.7), p.r + Math.PI / 2);
        if (P.leyes.cuidado && a(15) < P.leyes.cuidado * 0.3) for (const u of [-11.5, 11.5]) pon('maceta', ...en(u, frente - 0.5), p.r);
      } else if (p.z === ZONA.SERVICIO && p.sv === 'parque' && p.n) {
        const [px, py] = en(-6, 6); pon('petanca', px, py, p.r, '#fff', 1, 0.2); for (let i = 0; i < 4; i++) { const g = i * 1.7 + a(i); pon('viejo', ...en(-6 - 2.2 + Math.cos(g) * 1, 6 + Math.sin(g) * 1.6), -g + p.r, ['#d8d0bc', '#7c8a94', '#a8a08a', '#5d6a58'][i]); } if (plantada) planta(...en(6, -6), p.r, p.id); else this.juegan(p, en, 5, -4, 3, pon);
      } else if (plantada && !p.z && !p.n && !p.f && (construidas.get(p.t) ?? 0) > 1 && a(30) < 0.5) {
        planta(...en(0, frente + 5), p.r, p.id);
      } else if (!p.z && !p.n && !p.f && (construidas.get(p.t) ?? 0) > 1) { // un solar entre casas: se tiende o se juega
        if (a(1) < 0.3) this.juegan(p, en, 0, 0, 5, pon, true); else if (a(1) < 0.5) pon('tendedero', ...en(0, 3), p.r + a(3));
      } else if (p.z === ZONA.HUERTA && p.n) {
        const L = p.f ? FONDO_HUERTA : FONDO; if (a(1) < 0.5) for (let i = 0; i < 1 + Math.floor(a(2) * 3); i++) pon('llaurador', ...en((a(i + 3) - 0.5) * 18, (a(i + 7) - 0.5) * (L - 8)), a(i + 11) * 6.28, ROPA[Math.floor(a(i + 5) * 8)], 1, 0.05);
        if (p.c === 3) { if (a(24) < 0.4) for (let i = 0; i < 1 + a(25) * 4; i++) pon('garza', ...en((a(i + 31) - 0.5) * 20, (a(i + 37) - 0.5) * (L - 6)), a(i + 41) * 6.3, '#fff', 1, 0.05); }
        else if (anyo < 1990 && a(24) < 0.12) for (let i = 0; i < 5; i++) pon('gallina', ...en(7 + a(i + 31) * 4, (a(i + 37) - 0.5) * 6), a(i + 41) * 6.3, PELAJE[Math.floor(a(i + 45) * 5)], 1, 0.08);
        if (a(9) < 0.16) { const k = anyo < 1970 || (anyo < 1980 && a(10) < 0.5) ? 'carro' : 'tractor', j = pon(k, ...en(0, 0), p.r, ['#c8402c', '#3f7a4a', '#3f6aa0'][Math.floor(a(12) * 3)]); if (j >= 0) this.campos.push({ k, j, en, r: p.r, l: L - 16, f: a(13) * 60, u: (a(14) - 0.5) * 12 }); }
      }
      if (p.n > 1 && p.z !== ZONA.HUERTA && this.bandadas.length < 6 && a(20) < 0.12) { const F = { x: p.x, y: p.y, h: 20 + p.n * 7, R: 14 + a(21) * 16, f: a(22) * 6, l: [] }; for (let i = 0; i < 9; i++) { const j = pon('paloma', p.x, p.y, 0); if (j >= 0) F.l.push(j); } this.bandadas.push(F); }
    }
    if (plantada) for (const id of construidas.keys()) { const t = red.tramos.get(id); if (!t?.peatonal || t.alto || t.largo < 40) continue; const a = red.nodos.get(t.a), b = red.nodos.get(t.b); planta((a.x + b.x) / 2, (a.y + b.y) / 2, Math.atan2(b.y - a.y, b.x - a.x), t.id ?? id); }
    if (fiesta) for (const [id, casas] of construidas) { const t = red.tramos.get(id); if (!t?.tipo || t.alto || t.puente || casas < 3) continue; const a = red.nodos.get(t.a), b = red.nodos.get(t.b), ux = (b.x - a.x) / t.largo, uy = (b.y - a.y) / t.largo; for (let d = 22; d < t.largo - 18; d += 21) pon('guirnalda', a.x + ux * d, a.y + uy * d, Math.atan2(uy, ux), '#fff', (TIPOS[t.tipo].medio + 2.6) * 2, 0); }
    for (const [k, m] of Object.entries(this.m)) { m.count = n[k]; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
  }

  /** Unos críos corriendo detrás de un balón. */
  juegan(p, en, u, w, cuantos, pon, porterias) {
    const b = pon('balon', ...en(u, w), 0); if (b < 0) return; const l = [];
    for (let i = 0; i < cuantos; i++) { const j = pon('crio', ...en(u, w), 0, ROPA[Math.floor(azar(p.id + i) * 8)]); if (j >= 0) l.push(j); }
    if (porterias) for (const s of [-1, 1]) pon('porteria', ...en(u + s * 8.5, w), p.r + Math.PI / 2);
    this.crios.push({ en, u, w, b, l, R: porterias ? 7.5 : 3.5, f: azar(p.id) * 50 });
  }

  mover(P, x, y, dt, distancia) {
    this.grupo.visible = distancia < 560 && this.cuanta > 0; if (!this.grupo.visible) return;
    const s = this.sitio, clave = `${P.recados.cambio ?? 0}|${P.leyes.cuidado}|${P.red.cambio}|${P.luna()}|${this.cuanta}|${P.fiestas.length}|${P.luna() % 12 === 2 ? P.semana : 0}`;
    if (!s || s.P !== P || Math.hypot(s.x - x, s.y - y) > 100 || (s.clave !== clave)) { this.sitio = { P, x, y, clave }; this.repartir(P, x, y); }
    this.reloj.value = (this.reloj.value + dt) % 3600; if (!dt && this.quieto === this.sitio) return; this.quieto = this.sitio;
    const T = this.reloj.value, M = this.M ??= new THREE.Matrix4(), q = this.q ??= new THREE.Quaternion(), Y = this.Y ??= new THREE.Vector3(0, 1, 0), v = this.v ??= new THREE.Vector3(), uno = this.uno ??= new THREE.Vector3(1, 1, 1);
    const pon = (k, j, px, py, h, giro) => this.m[k].setMatrixAt(j, M.compose(v.set(px, h, -py), q.setFromAxisAngle(Y, giro), uno));
    for (const g of this.crios) { // el balón va y viene; cada crío lo persigue con retraso
      const pelota = (t) => [g.u + Math.sin(t * 0.55 + g.f) * g.R * 0.8 + Math.sin(t * 1.3 + g.f) * g.R * 0.2, g.w + Math.sin(t * 0.83 + g.f * 2) * g.R * 0.75], t = T, [bu, bw] = pelota(t);
      pon('balon', g.b, ...g.en(bu, bw), 0.16 + Math.abs(Math.sin(t * 3 + g.f)) * 0.5, t * 5);
      g.l.forEach((j, i) => { const r = 0.45 + i * 0.38, f = (u) => { const [a, b] = pelota(u - r); return g.en(a + Math.cos(i * 2.1) * (0.7 + i * 0.35), b + Math.sin(i * 2.1) * (0.7 + i * 0.35)); }, [ax, ay] = f(t), [cx, cy] = f(t + 0.1); pon('crio', j, ax, ay, 0.1, Math.atan2(cy - ay, cx - ax)); });
    }
    for (const F of this.bandadas) F.l.forEach((j, i) => { const g = T * (9 / F.R) + F.f, r = F.R + Math.sin(i * 4.1 + T * 0.6) * 2.5, a = g - i * 0.09; pon('paloma', j, F.x + Math.cos(a) * r + Math.sin(i * 7) * 1.6, F.y + Math.sin(a) * r + Math.cos(i * 5) * 1.6, F.h + Math.sin(g * 0.7 + i) * 1.6, a + Math.PI / 2); });
    for (const c of this.campos) { const z = (T * 0.9 + c.f) % (c.l * 2), ida = z < c.l, w = (ida ? z : c.l * 2 - z) - c.l / 2; pon(c.k, c.j, ...c.en(c.u, w), 0.05, c.r + (ida ? Math.PI / 2 : -Math.PI / 2)); }
    for (const k of ['balon', 'crio', 'paloma', 'carro', 'tractor']) this.m[k].instanceMatrix.needsUpdate = true;
  }
}
