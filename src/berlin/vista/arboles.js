// Los árboles de Berlín: tilos, plátanos, abedules y pinos con ramas de verdad. En otoño amarillean, en invierno solo queda el ramaje y la nieve encima.
import * as THREE from 'three';
import { reloj } from '../../vista/detalle.js';
import { nieve, otono, pelado } from './texturas.js';

const azar = (n) => { const s = Math.sin(n * 127.1 + 5.3) * 43758.5453; return s - Math.floor(s); }, V = (x, y, z) => new THREE.Vector3(x, y, z), LADO = 512;
export const ESPECIES = ['tilo', 'platano', 'abedul', 'pino', 'mata'];

/** Cuatro racimos pintados: hoja ancha, ramitas desnudas, hoja menuda y aguja de pino. */
function lamina() {
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = LADO * 2;
  for (let q = 0; q < 4; q++) {
    g.save(); g.translate((q % 2) * LADO, (q >> 1) * LADO); g.beginPath(); g.rect(6, 6, LADO - 12, LADO - 12); g.clip();
    if (q === 1) { g.strokeStyle = '#8f8478'; g.lineCap = 'round'; const rama = (x, y, a, l, w, n) => { if (n < 0) return; const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + X) / 2 + (azar(x + n) - 0.5) * l * 0.3, (y + Y) / 2, X, Y); g.stroke(); for (let i = 0; i < 3; i++) rama(x + (X - x) * (0.4 + i * 0.3), y + (Y - y) * (0.4 + i * 0.3), a + (azar(X + i * 3 + n) - 0.5) * 1.9, l * (0.5 + azar(Y + i) * 0.25), w * 0.62, n - 1); }; for (let i = 0; i < 3; i++) rama(LADO * (0.35 + i * 0.15), LADO * 0.97, -1.57 + (i - 1) * 0.45, LADO * 0.36, 9, 4); g.restore(); continue; }
    const N = [250, 0, 420, 560][q]; for (let i = 0; i < N; i++) {
      const a = azar(i + q * 900) * 6.283, r = Math.sqrt(azar(i * 3.3 + q * 70)) * LADO * 0.43 * (0.78 + 0.22 * Math.sin(a * 5 + q)), k = (i / N) * 0.5 + 0.5 * azar(i * 7.7), v = Math.round(100 + k * 155); g.save(); g.translate(LADO / 2 + Math.cos(a) * r, LADO / 2 + Math.sin(a) * r); g.rotate(azar(i * 5.1 + q) * 6.283); g.fillStyle = `rgb(${v},${v},${Math.round(v * 0.86)})`;
      if (q === 3) g.fillRect(-24, -1.7, 48, 3.4); else { const L = q ? 14 : 24, A = q ? 8 : 15; g.beginPath(); g.moveTo(-L, 0); g.quadraticCurveTo(-L * 0.2, -A * 1.6, L, 0); g.quadraticCurveTo(-L * 0.2, A * 1.6, -L, 0); g.fill(); g.strokeStyle = 'rgba(0,0,0,.2)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-L, 0); g.lineTo(L, 0); g.stroke(); } g.restore();
    } g.restore();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

/** Va juntando palos y racimos. clase: 0 madera, 0.6 ramitas (siempre están) y 1 hoja. suerte: cuándo cae cada racimo. */
class Copa {
  constructor() { this.d = { position: [], normal: [], uv: [], color: [], suerte: [] }; }
  punto(p, n, u, v, c, clase, s) { const d = this.d; d.position.push(p.x, p.y, p.z); d.normal.push(n.x, n.y, n.z); d.uv.push(u, v); d.color.push(c.r, c.g, c.b, clase); d.suerte.push(s); }
  palo(a, b, r0, r1, color, n = 5) {
    const d = b.clone().sub(a).normalize(), u = (Math.abs(d.y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0)).cross(d).normalize(), w = d.clone().cross(u), c = new THREE.Color(color), P = (q, r, i) => { const t = (i / n) * 6.2832, e = u.clone().multiplyScalar(Math.cos(t)).addScaledVector(w, Math.sin(t)); return [q.clone().addScaledVector(e, r), e]; };
    for (let i = 0; i < n; i++) { const [A, N] = P(a, r0, i), [B, O] = P(a, r0, i + 1), [C] = P(b, r1, i + 1), [D] = P(b, r1, i); for (const [p, m] of [[A, N], [B, O], [C, O], [A, N], [C, O], [D, N]]) this.punto(p, m, 0, 0, c, 0, 1); }
  }
  racimo(p, tam, q, cuadro, color, luz, clase, s) { const cu = [(cuadro % 2) * 0.5, 0.5 - (cuadro >> 1) * 0.5]; for (const [v, w] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) this.punto(V(v * tam, w * tam, 0).applyQuaternion(q).add(p), luz, cu[0] + (v * 0.5 + 0.5) * 0.5, cu[1] + (w * 0.5 + 0.5) * 0.5, color, clase, s); }
  /** Hojas repartidas por las bolas de la copa, con la luz de una copa entera. */
  fronda(bolas, tam, n, cuadro, verde, C) {
    const base = new THREE.Color(verde), K = new THREE.Color(), q = new THREE.Quaternion(), Z = V(0, 0, 1); let i = 0;
    for (const [x, y, z, r, chata = 1] of bolas) for (let j = 0; j < n; j++, i++) { const u = azar(i * 1.7) * 2 - 1, a = azar(i * 2.9 + 1) * 6.283, s = Math.sqrt(1 - u * u), d = V(Math.cos(a) * s, u, Math.sin(a) * s), e = r * (0.6 + 0.44 * azar(i * 4.3)), p = V(x + d.x * e, y + d.y * e * chata, z + d.z * e);
      q.setFromUnitVectors(Z, d.clone().add(V(azar(i * 8.3) - 0.5, azar(i * 9.1) - 0.5, azar(i * 3.7) - 0.5).multiplyScalar(1.5)).normalize()); const L = p.clone().sub(C).normalize().multiplyScalar(0.7).addScaledVector(d, 0.5).add(V(0, 0.2, 0)).normalize(), h = Math.max(0, Math.min(1, ((p.y - y) / (r * chata)) * 0.5 + 0.5)); K.copy(base).multiplyScalar((0.42 + 0.72 * h) * (0.8 + 0.4 * azar(i * 5.9))); this.racimo(p, tam * (0.75 + 0.5 * azar(i * 6.1)), q, cuadro, K, L, 1, cuadro === 3 ? 2 : azar(i * 7.3 + 2)); }
  }
  /** Ramitas finas al final de las ramas: son la copa del invierno. */
  ramaje(puntas, tam, color) { const c = new THREE.Color(color), q = new THREE.Quaternion(), giro = new THREE.Quaternion(); puntas.forEach(([p, d], i) => { for (let k = 0; k < 2; k++) { q.setFromUnitVectors(V(0, 1, 0), d); giro.setFromAxisAngle(V(0, 1, 0), i * 1.3 + k * 1.571); q.multiply(giro); this.racimo(p.clone().addScaledVector(d, tam * 0.75), tam, q, 1, c, d.clone().add(V(0, 0.4, 0)).normalize(), 0.6, 2); } }); }
  geometria() { const g = new THREE.BufferGeometry(); for (const [k, n] of [['position', 3], ['normal', 3], ['uv', 2], ['color', 4], ['suerte', 1]]) g.setAttribute(k, new THREE.Float32BufferAttribute(this.d[k], n)); return g; }
}

function hacer(k, lejos) {
  const s = new Copa(), n = lejos ? 3 : 5, M = lejos === 2 ? 0.125 : lejos ? 0.3 : 1, T = lejos === 2 ? 2.35 : lejos ? 1.6 : 1, // 2: a más de medio kilómetro
    N = (x) => Math.max(1, Math.round(x * M));
  if (k === 'pino') { s.palo(V(0, 0, 0), V(0.02, 0.62, 0), 0.026, 0.017, '#8a5f42', n); if (!lejos) for (let i = 0; i < 7; i++) { const a = i * 2.4, h = 0.42 + i * 0.05; s.palo(V(0.015, h, 0), V(Math.cos(a) * 0.17, h + 0.1, Math.sin(a) * 0.17), 0.009, 0.004, '#8a5f42', 3); } s.fronda([[0.02, 0.84, 0, 0.17, 0.75], [0.13, 0.7, 0.05, 0.14, 0.6], [-0.13, 0.68, -0.05, 0.15, 0.6], [0.02, 0.62, 0.14, 0.12, 0.6], [0.02, 0.64, -0.15, 0.13, 0.6]], 0.07 * T, N(30), 3, '#4f6b45', V(0, 0.6, 0)); return s.geometria(); }
  if (k === 'mata') { for (let i = 0; i < (lejos ? 0 : 5); i++) { const a = i * 1.26; s.palo(V(0, 0, 0), V(Math.cos(a) * 0.35, 0.7, Math.sin(a) * 0.35), 0.03, 0.01, '#5f5145', 3); } s.fronda([[0, 0.55, 0, 0.42, 0.9], [0.32, 0.4, 0.15, 0.34, 0.9], [-0.3, 0.42, -0.12, 0.36, 0.9]], 0.22 * T, lejos ? 4 : 15, 2, '#66804a', V(0, 0.1, 0)); return s.geometria(); }
  const E = { // tronco, copa (centro, radio, alto), color de hoja y ramas
    tilo: { r: 0.03, c: '#5a4c40', h: 0.3, y: 0.62, R: 0.25, Y: 0.33, v: '#66834a', q: 0, b: [[0, 0.8, 0, 0.17], [0.1, 0.62, 0.05, 0.2], [-0.1, 0.6, -0.05, 0.2], [0.02, 0.45, 0.12, 0.16], [0.02, 0.47, -0.13, 0.16]] },
    platano: { r: 0.036, c: '#847a66', h: 0.32, y: 0.62, R: 0.33, Y: 0.28, v: '#7c944d', q: 0, b: [[0.02, 0.77, 0, 0.22], [0.2, 0.62, 0.08, 0.18], [-0.2, 0.63, -0.08, 0.19], [-0.02, 0.6, 0.21, 0.17], [0.05, 0.58, -0.21, 0.17]] },
    abedul: { r: 0.016, c: '#d9d4c8', h: 0.35, y: 0.64, R: 0.17, Y: 0.36, v: '#8fa552', q: 2, b: [[0, 0.86, 0, 0.11], [0.05, 0.7, 0.03, 0.14], [-0.05, 0.56, -0.03, 0.15], [0.03, 0.42, 0.06, 0.12]] } }[k];
  s.palo(V(0, 0, 0), V(0.008, E.h, 0), E.r * 1.25, E.r, E.c, lejos ? (lejos === 2 ? 3 : 4) : 7); s.palo(V(0.008, E.h, 0), V(0, E.y + E.Y * 0.55, 0), E.r * 0.85, E.r * 0.2, E.c, n); const puntas = [], R = lejos === 2 ? 2 : lejos ? 5 : 13;
  for (let i = 0; i < R; i++) { const f = i / R, a = i * 2.4, y0 = E.h * 0.95 + (E.y + E.Y * 0.4 - E.h) * f, l = E.R * (1.02 - Math.abs(f - 0.3) * 0.7), p0 = V(0, y0, 0), p1 = V(Math.cos(a) * l * 0.62, y0 + l * (0.42 + f * 0.6), Math.sin(a) * l * 0.62); if (!lejos) { s.palo(p0, p1, E.r * (0.5 - f * 0.25), E.r * 0.2, E.c, 4); const b = a + 0.9, p2 = p1.clone().lerp(p0, 0.45), p3 = p2.clone().add(V(Math.cos(b) * l * 0.36, l * 0.3, Math.sin(b) * l * 0.36)); s.palo(p2, p3, E.r * 0.2, E.r * 0.08, E.c, 3); puntas.push([p3, p3.clone().sub(p2).normalize()]); } puntas.push([p1.clone().lerp(p0, 0.25), p1.clone().sub(p0).normalize()]); }
  puntas.push([V(0, E.y + E.Y * 0.4, 0), V(0.05, 1, 0).normalize()]); s.ramaje(puntas, lejos ? E.R * 0.62 : E.R * 0.42, k === 'abedul' ? '#6a5148' : '#6b5c50'); s.fronda(E.b, 0.083 * T * (k === 'abedul' ? 0.8 : 1), N(k === 'abedul' ? 34 : 32), E.q, E.v, V(0, E.y - 0.05, 0)); return s.geometria();
}
export function formas() { const m = {}; for (const k of ESPECIES) { m[k] = hacer(k, false); m[`${k}-lejos`] = hacer(k, 1); m[`${k}-mota`] = k === 'mata' ? m['mata-lejos'] : hacer(k, 2); } return m; }

const CAE = `attribute float suerte; uniform float reloj, pelado;
  vec3 vuela(vec3 p, float clase, vec3 sitio) { if (clase > .9 ? suerte < pelado * 1.02 : clase > .5 && pelado < .2) return vec3(0.); float v = sin(reloj * 1.3 + sitio.x * .05 + sitio.z * .04 + p.y * 2.) * .5 + sin(reloj * 2.9 + sitio.x * .4 + p.x * 5.) * .22; p.xz += v * p.y * p.y * .018; return p; }`;
const SITIO = 'vec3 sitio = vec3(0.);\n#ifdef USE_INSTANCING\nsitio = instanceMatrix[3].xyz;\n#endif\n';
const datos = { reloj, pelado, nieve, otono };
/** Madera y hojas en un solo material, y su sombra, que también pierde la hoja. */
export function materiales() {
  const map = lamina(), hoja = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, map, alphaTest: 0.4 }), sombra = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: 0.4, side: THREE.DoubleSide });
  hoja.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, datos); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${CAE}\nvarying float vClase, vLejos, vTono, vAlza, vAlto;`).replace('#include <begin_vertex>', `${SITIO}vec3 transformed = vuela(position, color.a, sitio); vClase = color.a; vTono = fract(sin(dot(floor(sitio.xz), vec2(12.98, 78.23))) * 437.58); vAlza = normal.y; vAlto = position.y;`).replace('#include <project_vertex>', '#include <project_vertex>\nvLejos = -mvPosition.z;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float nieve, otono; varying float vClase, vLejos, vTono, vAlza, vAlto;').replace('#include <map_fragment>', '').replace('#include <color_fragment>', `#include <color_fragment>
        float blanco = nieve * 1.3 * smoothstep(-.1, .7, vAlza);
        if (vClase > .5) { vec4 tx = texture2D(map, vMapUv); diffuseColor.a = tx.a * (1. + min(1.4, vLejos * .0026)); if (vClase > .9) { diffuseColor.rgb *= tx.rgb * 1.62 * mix(vec3(.8, .93, .92), vec3(1.06, 1.04, .86), vTono); float l = dot(diffuseColor.rgb, vec3(.3, .55, .15)); diffuseColor.rgb = mix(diffuseColor.rgb, l * mix(vec3(2.1, 1.35, .3), vec3(1.7, .75, .28), smoothstep(.55, .9, vTono)), otono * smoothstep(.05, .5, fract(vTono * 7.) + otono * .4)); } else { diffuseColor.a *= 1.25; blanco *= .8; } }
        else { diffuseColor.a = 1.; float raya = fract(sin(floor(vAlto * 46.) * 91.7) * 43.7); diffuseColor.rgb *= diffuseColor.r > .5 ? .3 + .7 * step(.3, raya) : .8 + .35 * raya; }
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.72, .76, .83), clamp(blanco, 0., .85));`).replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;').replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nif (vClase > .9) reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(.40, .44, .14) * .2;');
  };
  hoja.customProgramCacheKey = () => 'arbol-berlin';
  sombra.onBeforeCompile = (s) => { Object.assign(s.uniforms, datos); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 color; varying float vClase;\n${CAE}`).replace('#include <begin_vertex>', `${SITIO}vec3 transformed = vuela(position, color.a, sitio); vClase = color.a;`); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vClase;').replace('#include <map_fragment>', 'diffuseColor.a = vClase > .5 ? texture2D(map, vMapUv).a * 1.2 : 1.;'); };
  sombra.customProgramCacheKey = () => 'arbol-berlin-sombra'; return { hoja, sombra };
}
