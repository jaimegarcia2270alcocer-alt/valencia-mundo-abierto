// La piel de los barcos: chapa con remaches, tablazón, cubierta, lona, cristales y carga a granel, pintadas en lienzos pequeños.
// Un solo material para toda la flota. El cuarto valor del color de cada punto dice qué lámina lleva.
import * as THREE from 'three';
import { cielo, noche, reloj } from '../../../vista/detalle.js';

const T = 256, azar = (n) => { const s = Math.sin(n * 91.7 + 2.9) * 43758.5453; return s - Math.floor(s); };
const caja = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const claro = (k, a) => (k > .5 ? `rgba(255,255,255,${(k - .5) * a})` : `rgba(0,0,0,${(.5 - k) * a})`);
const mancha = (g, n, a, tono) => { for (let i = 0; i < n; i++) { const x = azar(i * 1.7 + n) * T, y = azar(i * 2.9 + n) * T, r = 8 + azar(i * 3.1) * 46; for (const dx of [-T, 0, T]) for (const dy of [-T, 0, T]) { const d = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r); d.addColorStop(0, `rgba(${tono},${a})`); d.addColorStop(1, `rgba(${tono},0)`); g.fillStyle = d; g.fillRect(x + dx - r, y + dy - r, r * 2, r * 2); } } };
/** Cristal: además de dibujarlo deja la señal de «esto es vidrio» para que refleje de día y se encienda de noche. */
const vidrio = (g, x, y, w, h, redondo) => { g.save(); g.beginPath(); if (redondo) g.arc(x, y, w, 0, 7); else g.rect(x, y, w, h); g.clip(); g.clearRect(0, 0, T, T); g.globalAlpha = .5; g.fillStyle = '#4a5f6c'; g.fillRect(0, 0, T, T); g.restore(); };
/** e: metros que ocupa la lámina entera, a lo largo y a lo alto. */
const LAMINAS = {
  liso: { e: [4, 4], f() {} },
  chapa: { e: [7.2, 4.8], f(g) { for (let j = 0; j < 4; j++) { const y = j * 64; for (let i = -1; i < 3; i++) { const x = i * 128 + (j % 2) * 64, k = azar(i * 3 + 3 + j * 7.3); caja(g, claro(k, .2), x, y, 128, 64); caja(g, 'rgba(0,0,0,.36)', x, y, 1.6, 64); caja(g, 'rgba(255,255,255,.13)', x + 1.6, y, 1.4, 64); for (let q = 4; q < 64; q += 8) { caja(g, 'rgba(0,0,0,.3)', x + 5, y + q + 1, 2.4, 2.4); caja(g, 'rgba(255,255,255,.24)', x + 5, y + q, 2, 1.6); } } caja(g, 'rgba(0,0,0,.42)', 0, y, T, 2.2); caja(g, 'rgba(255,255,255,.14)', 0, y + 2.2, T, 1.6); for (let x = 3; x < T; x += 8) { caja(g, 'rgba(0,0,0,.32)', x, y + 7, 2.4, 2.4); caja(g, 'rgba(255,255,255,.26)', x, y + 6, 2, 1.6); } } mancha(g, 12, .09, '60,40,26'); } },
  tabla: { e: [6, 2.4], f(g) { for (let j = 0; j < 10; j++) { const y = j * 25.6; caja(g, claro(azar(j * 3.1), .34), 0, y, T, 25.6); caja(g, 'rgba(0,0,0,.5)', 0, y, T, 2.2); caja(g, 'rgba(255,255,255,.12)', 0, y + 2.2, T, 1.4); const x = azar(j * 5.7) * T; caja(g, 'rgba(0,0,0,.45)', x, y, 2, 25.6); for (let q = 12; q < T; q += 42) { caja(g, 'rgba(0,0,0,.35)', q, y + 7, 2.4, 2.4); caja(g, 'rgba(0,0,0,.35)', q, y + 18, 2.4, 2.4); } for (let i = 0; i < 9; i++) caja(g, 'rgba(0,0,0,.09)', azar(i + j * 11) * T, y + 4 + azar(i * 3 + j) * 18, 50, 1.2); } } },
  cubierta: { e: [2.4, 6], f(g) { for (let i = 0; i < 16; i++) { const x = i * 16; caja(g, claro(azar(i * 2.7 + 1), .36), x, 0, 16, T); caja(g, 'rgba(20,14,8,.62)', x, 0, 1.7, T); const y = azar(i * 7.7) * T; caja(g, 'rgba(20,14,8,.5)', x, y, 16, 1.6); for (let q = 0; q < 5; q++) caja(g, 'rgba(60,40,20,.10)', x + 3 + azar(i * 3 + q) * 10, azar(q + i * 5) * T, 1.2, 60); } mancha(g, 9, .12, '50,36,20'); } },
  panel: { e: [3.6, 2.4], f(g) { for (let i = 0; i < 6; i++) { const x = i * 42.7; caja(g, 'rgba(0,0,0,.24)', x, 0, 1.8, T); caja(g, 'rgba(255,255,255,.2)', x + 1.8, 0, 1.2, T); } caja(g, 'rgba(0,0,0,.2)', 0, 0, T, 6); caja(g, 'rgba(0,0,0,.14)', 0, T - 34, T, 3); mancha(g, 6, .1, '90,70,46'); } },
  lona: { e: [5, 5], f(g) { for (let i = 0; i < 8; i++) { caja(g, claro(azar(i * 4.1), .12), i * 32, 0, 32, T); caja(g, 'rgba(70,56,36,.42)', i * 32, 0, 1.4, T); caja(g, 'rgba(70,56,36,.2)', i * 32 + 3.4, 0, 1, T); } mancha(g, 14, .13, '96,76,44'); } },
  cristal: { e: [1, 1], f(g) { caja(g, '#f3efe4', 0, 0, T, T); caja(g, 'rgba(0,0,0,.3)', 0, 0, T, 7); caja(g, 'rgba(0,0,0,.3)', 0, 0, 7, T); vidrio(g, 26, 26, T - 52, T - 52); } },
  portillo: { e: [1, 1], f(g) { g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.arc(128, 136, 108, 0, 7); g.fill(); g.fillStyle = '#c9a65a'; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.fill(); g.fillStyle = '#7d6230'; g.beginPath(); g.arc(128, 128, 82, 0, 7); g.fill(); vidrio(g, 128, 128, 74, 0, 1); } },
  puerta: { e: [1, 1], f(g) { caja(g, 'rgba(0,0,0,.45)', 0, 0, T, T); caja(g, '#ffffff', 18, 14, T - 36, T - 14); for (const y of [30, 146]) { caja(g, 'rgba(0,0,0,.24)', 48, y, T - 96, 92); caja(g, 'rgba(255,255,255,.4)', 54, y + 6, T - 104, 84); } caja(g, '#c9a65a', T - 52, 128, 14, 22); } },
  escotilla: { e: [2.4, 2.4], f(g) { for (let i = 0; i < 6; i++) { caja(g, claro(azar(i * 5.1 + 2), .26), 0, i * 42.7, T, 42.7); caja(g, 'rgba(0,0,0,.4)', 0, i * 42.7, T, 2.6); } for (const x of [30, T - 40]) caja(g, 'rgba(0,0,0,.26)', x, 0, 8, T); mancha(g, 9, .2, '96,44,26'); } },
  grano: { e: [3, 3], f(g) { for (let i = 0; i < 2600; i++) { const k = azar(i * 1.3), r = 2 + azar(i * 4.1) * 9; g.fillStyle = claro(k, .85); g.beginPath(); g.arc(azar(i * 2.1) * T, azar(i * 3.7) * T, r / 2, 0, 7); g.fill(); } } },
  cuaderna: { e: [3.6, 3.6], f(g) { caja(g, '#4a3a2c', 0, 0, T, T); for (let i = 0; i < 8; i++) { caja(g, '#ffffff', i * 32, 0, 17, T); caja(g, 'rgba(0,0,0,.4)', i * 32 + 14, 0, 3, T); } for (const y of [40, 168]) caja(g, '#e8e2d4', 0, y, T, 9); } },
  caja: { e: [2.4, 2.4], f(g) { for (let i = 0; i < 16; i++) { caja(g, 'rgba(0,0,0,.28)', i * 16, 0, 5, T); caja(g, 'rgba(255,255,255,.2)', i * 16 + 8, 0, 4, T); } caja(g, 'rgba(0,0,0,.4)', 0, 0, T, 8); caja(g, 'rgba(0,0,0,.4)', 0, T - 8, T, 8); mancha(g, 7, .2, '96,48,26'); } },
  sucia: { e: [6, 4], f(g) { LAMINAS.chapa.f(g); mancha(g, 26, .5, '122,58,28'); mancha(g, 16, .4, '64,34,24'); } },
  tela: { e: [1, 1], f() {} },
};
export const CAPAS = Object.fromEntries(Object.keys(LAMINAS).map((k, i) => [k, i])), METROS = Object.fromEntries(Object.entries(LAMINAS).map(([k, v]) => [k, v.e]));
function pila() {
  const n = Object.keys(LAMINAS), datos = new Uint8Array(T * T * 4 * n.length).fill(255);
  n.forEach((k, i) => { const c = document.createElement('canvas'); c.width = c.height = T; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.fillRect(0, 0, T, T); LAMINAS[k].f(g); const d = g.getImageData(0, 0, T, T).data; for (let y = 0; y < T; y++) datos.set(d.subarray(y * T * 4, (y + 1) * T * 4), (i * T + (T - 1 - y)) * T * 4); });
  const t = new THREE.DataArrayTexture(datos, T, T, n.length); return Object.assign(t, { format: THREE.RGBAFormat, colorSpace: THREE.SRGBColorSpace, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, anisotropy: 4, needsUpdate: true });
}
const RUIDO = 'float azB(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); } float ruB(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(azB(i), azB(i + vec2(1., 0.)), f.x), mix(azB(i + vec2(0., 1.)), azB(i + 1.), f.x), f.y); }';
let unico = null;
/** El material de todos los barcos y de los cascos en grada. */
export function materialBarcos() {
  if (unico) return unico; const m = unico = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), capas = { value: pila() };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { capasB: capas, reloj, noche, cAlto: cielo.alto, cBajo: cielo.bajo });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vUvB, vB, vNB, vLB; uniform float reloj;').replace('#include <color_vertex>', 'vColor = vec4(color.rgb * color.rgb, 1.);\n#ifdef USE_INSTANCING_COLOR\nvColor.rgb *= mix(vec3(1.), instanceColor.rgb, step(.97, min(color.r, min(color.g, color.b))));\n#endif\n vUvB = vec3(uv, floor(color.a * 255. + .5));')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nif (vUvB.z > ${CAPAS.tela - .5}) { float o = uv.x * 7. - reloj * 6.5 + float(modelMatrix[3].x); transformed += normal * sin(o) * uv.x * .22; transformed.y += sin(o * .7) * uv.x * .08 - uv.x * uv.x * .12; } vLB = position;`)
      .replace('#include <project_vertex>', '#include <project_vertex>\nvB = (modelMatrix * vec4(transformed, 1.)).xyz; vNB = mat3(modelMatrix) * normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vUvB, vB, vNB, vLB; uniform float noche; uniform vec3 cAlto, cBajo; uniform mediump sampler2DArray capasB; float vidrioB = 0.; ${RUIDO}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec4 tB = texture(capasB, vUvB); vidrioB = 1. - smoothstep(.5, .95, tB.a); diffuseColor.rgb *= tB.rgb; float lejosB = distance(vB, cameraPosition), hB = vLB.y, fierro = step(${CAPAS.chapa - .5}, vUvB.z) * step(vUvB.z, ${CAPAS.chapa + .5}) + step(${CAPAS.sucia - .5}, vUvB.z) * step(vUvB.z, ${CAPAS.sucia + .5}), paredB = 1. - abs(vNB.y);
        float ch = ruB(vec2(vLB.z * 4.6 + vLB.x, hB * .3)), gr = ruB(vec2(vLB.z * .5, hB * .6 + vLB.x * .3)); // churretes de óxido desde la borda y costra en la flotación
        float ox = fierro * paredB * (smoothstep(.72, .97, ch) * .34 + smoothstep(.55, .85, gr) * .3 * smoothstep(1.5, .1, abs(hB - .2))); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.24, .085, .03) * (.6 + ch * .8), clamp(ox, 0., .7));
        diffuseColor.rgb *= .9 + .2 * ruB(vLB.xz * .8 + hB); float mojado = smoothstep(.5, .06, vB.y) * paredB; diffuseColor.rgb *= 1. - .5 * mojado;`)
      .replace('#include <emissivemap_fragment>', `{ vec3 V = normalize(cameraPosition - vB), N = normalize(vNB); if (dot(N, V) < 0.) N = -N; vec3 R = reflect(-V, N); float roce = pow(1. - max(dot(N, V), 0.), 3.); vec3 c = mix(cBajo, cAlto, pow(max(R.y, 0.), .5));
        totalEmissiveRadiance += c * (vidrioB * (.12 + .5 * roce) + (1. - vidrioB) * fierro * roce * .10) * (1. - noche * .9); totalEmissiveRadiance += vidrioB * vec3(1., .62, .26) * .95 * noche; diffuseColor.rgb *= 1. - vidrioB * .5; }`);
  };
  m.customProgramCacheKey = () => 'barcos'; return m;
}
