// Fachadas de Berlín pintadas a mano en un lienzo: casa de alquiler, ladrillo de fábrica, paneles, vidrio, ruina con huecos por los que se ve el cielo.
// Cada lámina tiene cuatro ventanas de ancho por cuatro pisos de alto.
import * as THREE from 'three';

const L = 128, T = L * 4;
const azar = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const lienzo = () => { const c = document.createElement('canvas'); c.width = c.height = T; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.fillRect(0, 0, T, T); return [c, g]; };
const cristal = (g, x, y, w, h, n = 0) => { const d = g.createLinearGradient(x, y, x + w * 0.6, y + h); d.addColorStop(0, ['#5a6f82', '#4c6174', '#465a6e'][n % 3]); d.addColorStop(0.5, '#33434f'); d.addColorStop(1, '#2a3844'); g.fillStyle = d; g.fillRect(x, y, w, h); };
const cada = (g, f) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.save(); g.translate(i * L, j * L); f(i, j); g.restore(); } };
const mugre = (g, n, a, tono = '40,34,30') => { for (let i = 0; i < n; i++) { const x = azar(i * 1.7) * T, y = azar(i * 2.9) * T, r = 12 + azar(i * 3.1) * 70, d = g.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, `rgba(${tono},${a})`); d.addColorStop(1, `rgba(${tono},0)`); g.fillStyle = d; g.fillRect(x - r, y - r, r * 2, r * 2); } };
const ladrillos = (g, a = 0.2, x0 = 0, y0 = 0, w = T, h = T) => { g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip(); for (let y = y0; y < y0 + h; y += 7) { g.fillStyle = `rgba(30,14,8,${a})`; g.fillRect(x0, y, w, 1.2); for (let x = x0 - ((y / 7) % 2 | 0) * 8; x < x0 + w; x += 16) { g.fillStyle = `rgba(30,14,8,${a})`; g.fillRect(x, y, 1.2, 7); const k = azar(x * 0.71 + y * 3.3); g.fillStyle = k > 0.5 ? `rgba(255,220,190,${(k - 0.5) * 0.34})` : `rgba(40,12,6,${(0.5 - k) * 0.4})`; g.fillRect(x + 1, y + 1, 15, 6); } } g.restore(); };
const chorretes = (g, n, a = 0.16) => { for (let i = 0; i < n; i++) { const x = azar(i * 5.3) * T, y = azar(i * 7.1) * T * 0.8, w = 3 + azar(i * 2.2) * 14, h = 60 + azar(i) * 170, d = g.createLinearGradient(0, y, 0, y + h); d.addColorStop(0, `rgba(30,28,26,${a})`); d.addColorStop(1, 'rgba(30,28,26,0)'); g.fillStyle = d; g.fillRect(x, y, w, h); } };

/** Ventana de casa vieja: alta, con guardapolvo, alféizar y cuatro hojas. */
function ventana(g, i, j, roto = 0) {
  const frontis = j % 2 === 0;
  g.fillStyle = 'rgba(0,0,0,.20)'; g.fillRect(0, 0, L, 3); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, 3, L, 3);
  g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(33, 22, 68, 92); g.fillStyle = '#f3efe6'; g.fillRect(30, 19, 68, 92);
  if (frontis) { g.fillStyle = '#f3efe6'; g.beginPath(); g.moveTo(24, 19); g.lineTo(64, 4); g.lineTo(104, 19); g.fill(); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(24, 19, 80, 2.5); } else { g.fillStyle = '#f3efe6'; g.fillRect(25, 11, 78, 7); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(25, 18, 78, 2.5); }
  const n = i * 3 + j * 5;
  if (roto && azar(n * 3.3 + roto) < 0.62) { // cartón, tablas o nada
    const k = azar(n * 9.1 + roto); g.fillStyle = k < 0.4 ? '#8b7355' : k < 0.7 ? '#a39a86' : '#1b1816'; g.fillRect(37, 26, 54, 80); if (k < 0.4) { g.fillStyle = 'rgba(0,0,0,.35)'; for (let y = 26; y < 106; y += 13) g.fillRect(37, y, 54, 2); }
    if (k > 0.55) { g.fillStyle = 'rgba(20,16,14,.5)'; g.beginPath(); g.moveTo(34, 24); g.quadraticCurveTo(64, -34, 94, 24); g.fill(); }
  } else { cristal(g, 37, 26, 25, 80, n); cristal(g, 66, 26, 25, 80, n + 1); g.fillStyle = '#ece7db'; g.fillRect(62, 26, 4, 80); g.fillRect(37, 50, 54, 3.5); if (n % 4 === 1) { g.fillStyle = 'rgba(240,234,220,.75)'; g.fillRect(37, 53, 9, 53); g.fillRect(82, 53, 9, 53); } }
  g.fillStyle = '#e6e0d2'; g.fillRect(26, 111, 76, 5); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(26, 116, 76, 3);
}

export const LAMINAS = {
  altbau: (g) => { cada(g, (i, j) => ventana(g, i, j)); chorretes(g, 18, 0.1); },
  tocada: (g) => { cada(g, (i, j) => ventana(g, i, j, 1)); mugre(g, 14, 0.4); for (let i = 0; i < 10; i++) { const x = azar(i * 4.7) * T, y = azar(i * 6.1) * T, w = 14 + azar(i) * 38; g.fillStyle = '#8d6b5a'; g.beginPath(); for (let k = 0; k < 9; k++) { const a = k * 0.7, r = w * (0.35 + 0.35 * azar(i * 13 + k)); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.7); } g.fill(); } for (let i = 0; i < 240; i++) { g.fillStyle = 'rgba(50,38,32,.75)'; const r = 1 + azar(i) * 2.6; g.beginPath(); g.arc(azar(i * 1.3) * T, azar(i * 2.7) * T, r, 0, 7); g.fill(); } },
  ruina: (g) => { // muro quemado: ladrillo a la vista, restos de enlucido y ventanas sin nada detrás
    g.fillStyle = '#a08a7a'; g.fillRect(0, 0, T, T); ladrillos(g, 0.34); for (let i = 0; i < 26; i++) { const x = azar(i * 3.7) * T, y = azar(i * 5.9) * T; g.fillStyle = ['#d9cdb8', '#cbbda6', '#c4b9a6'][i % 3]; g.beginPath(); for (let k = 0; k < 11; k++) { const a = k * 0.572, r = (26 + azar(i) * 58) * (0.6 + 0.6 * azar(i * 7 + k)); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.fill(); }
    mugre(g, 22, 0.5, '24,18,15'); cada(g, (i, j) => { g.fillStyle = 'rgba(16,12,10,.62)'; g.beginPath(); g.moveTo(30, 34); g.quadraticCurveTo(40 + azar(i + j) * 40, -30, 98, 34); g.fill(); g.fillStyle = '#cfc4ae'; g.fillRect(30, 19, 68, 92); g.clearRect(37, 25, 54, 82); if (azar(i * 7 + j * 3) < 0.25) { g.fillStyle = '#2a211c'; g.fillRect(62, 25, 3, 82); g.fillRect(37, 54, 54, 3); } });
  },
  bajos: (g) => cada(g, (i, j) => { // portales, cocheras y tabernas de esquina
    g.fillStyle = 'rgba(0,0,0,.18)'; for (let y = 0; y < L; y += 18) g.fillRect(0, y, L, 2); const k = (i + j) % 4;
    if (k === 0) { g.fillStyle = '#efe8da'; g.beginPath(); g.moveTo(24, L); g.lineTo(24, 46); g.quadraticCurveTo(64, 2, 104, 46); g.lineTo(104, L); g.fill(); g.fillStyle = '#4a3425'; g.beginPath(); g.moveTo(33, L); g.lineTo(33, 48); g.quadraticCurveTo(64, 14, 95, 48); g.lineTo(95, L); g.fill(); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(62.5, 26, 3, 102); }
    else if (k === 2) { g.fillStyle = ['#3e4a3a', '#5a2f28', '#2f3d4a', '#4a3b22'][j]; g.fillRect(8, 14, 112, 24); g.fillStyle = 'rgba(240,226,190,.85)'; g.fillRect(24, 22, 54 + j * 6, 7); cristal(g, 12, 42, 104, 62, j); g.fillStyle = '#4a4036'; g.fillRect(12, 104, 104, 24); }
    else { g.fillStyle = '#efe8da'; g.fillRect(28, 24, 72, 82); cristal(g, 36, 32, 26, 68, k); cristal(g, 66, 32, 26, 68, k + 1); }
    g.fillStyle = '#8d8579'; g.fillRect(0, 118, L, 10); }),
  tienda: (g) => cada(g, (i, j) => { cristal(g, 5, 34, 118, 78, i); const v = g.createLinearGradient(0, 34, 0, 112); v.addColorStop(0, 'rgba(255,230,170,0)'); v.addColorStop(1, 'rgba(255,220,150,.16)'); g.fillStyle = v; g.fillRect(5, 34, 118, 78); g.fillStyle = '#d9d6cf'; g.fillRect(62, 34, 3, 78); g.fillStyle = ['#8c2f2a', '#2b4a63', '#c8c2b2', '#3f5a43'][(i + j * 2) % 4]; g.fillRect(0, 8, L, 26); g.fillStyle = 'rgba(255,250,235,.9)'; g.fillRect(18, 17, 40 + 12 * ((i + j) % 4), 8); g.fillStyle = '#6d675e'; g.fillRect(0, 112, L, 16); }),
  moderna: (g) => { cada(g, (i, j) => { g.fillStyle = '#e9e6de'; g.fillRect(20, 32, 88, 62); cristal(g, 24, 36, 52, 54, i + j); cristal(g, 79, 36, 25, 54, i + j + 1); if ((i + j) % 3 === 0) { g.fillStyle = 'rgba(238,230,210,.7)'; g.fillRect(24, 36, 14, 54); } g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(18, 94, 92, 4); g.fillStyle = 'rgba(0,0,0,.06)'; g.fillRect(0, 0, L, 2); }); chorretes(g, 14, 0.09); },
  balcon: (g) => cada(g, (i, j) => { g.fillStyle = 'rgba(0,0,0,.34)'; g.fillRect(4, 14, 120, 74); cristal(g, 12, 20, 60, 90, i + j); g.fillStyle = '#efece4'; g.fillRect(74, 20, 44, 74); cristal(g, 80, 30, 32, 52, i); g.fillStyle = ['#d8c27a', '#a9bcc4', '#d9d4c8', '#c49a86'][(i + j) % 4]; g.fillRect(2, 78, 124, 38); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(2, 116, 124, 4); }),
  panel: (g) => { cada(g, (i, j) => { g.fillStyle = `rgba(60,62,60,${0.05 + 0.1 * azar(i * 5 + j)})`; g.fillRect(0, 0, L, L); g.fillStyle = 'rgba(30,30,28,.6)'; g.fillRect(0, 0, L, 3); g.fillRect(0, 0, 3, L); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(3, 3, L, 2); g.fillStyle = '#f2f0ea'; g.fillRect(26, 34, 78, 58); cristal(g, 30, 38, 34, 50, i + j * 2); cristal(g, 67, 38, 33, 50, i + j); if ((i * 3 + j) % 4 === 0) { g.fillStyle = 'rgba(236,222,190,.8)'; g.fillRect(30, 38, 12, 50); } }); chorretes(g, 22, 0.14); },
  vidrio: (g) => cada(g, (i, j) => { for (let k = 0; k < 2; k++) cristal(g, 3 + k * 63, 6, 59, 84, i + j + k); g.fillStyle = 'rgba(70,90,104,.55)'; g.fillRect(0, 92, L, 33); g.fillStyle = '#c9ced0'; g.fillRect(0, 0, 3, L); g.fillRect(63, 0, 2, L); g.fillRect(0, 124, L, 4); }),
  fabrica: (g) => { ladrillos(g, 0.26); cada(g, (i, j) => { g.fillStyle = 'rgba(20,8,4,.5)'; g.beginPath(); g.moveTo(16, 112); g.lineTo(16, 40); g.quadraticCurveTo(64, 10, 112, 40); g.lineTo(112, 112); g.fill(); g.save(); g.beginPath(); g.moveTo(21, 108); g.lineTo(21, 43); g.quadraticCurveTo(64, 17, 107, 43); g.lineTo(107, 108); g.clip(); cristal(g, 21, 16, 86, 92, i + j); g.fillStyle = '#24221f'; for (let x = 21; x < 108; x += 14.3) g.fillRect(x, 16, 2, 92); for (let y = 24; y < 108; y += 14) g.fillRect(21, y, 86, 2); g.restore(); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(0, 0, 8, L); }); mugre(g, 10, 0.25); },
  palacio: (g) => cada(g, (i, j) => { g.fillStyle = 'rgba(120,96,60,.12)'; for (let y = 0; y < L; y += 16) for (let x = (y / 16 % 2) * 12; x < L; x += 24) g.fillRect(x, y, 23, 15); g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, 13, L); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(13, 0, 3, L); g.fillStyle = '#f3ead6'; g.fillRect(34, 18, 66, 94); cristal(g, 42, 26, 23, 80, i + j); cristal(g, 69, 26, 23, 80, i); g.fillStyle = 'rgba(0,0,0,.24)'; g.fillRect(30, 112, 74, 4); if (j % 2) { g.fillStyle = '#c98f5a'; g.fillRect(34, 4, 66, 9); } }),
  sorda: (g) => { ladrillos(g, 0.2); mugre(g, 26, 0.26); chorretes(g, 30, 0.24); g.fillStyle = 'rgba(235,225,205,.35)'; for (let i = 0; i < 7; i++) g.fillRect(azar(i) * T, azar(i * 3) * T, 60 + azar(i * 5) * 130, 40 + azar(i * 7) * 120); for (const [x, y] of [[90, 96], [90, 224], [90, 352], [360, 224], [360, 470]]) { g.fillStyle = '#d8cfbd'; g.fillRect(x - 3, y - 3, 30, 40); cristal(g, x, y, 24, 34, x); } },
  pintada: (g) => { ladrillos(g, 0.2); mugre(g, 12, 0.25); const C = ['#d8412f', '#2f7fd8', '#f2c230', '#3fae5a', '#e06aa8', '#f4f1ea', '#1d1b1f']; for (let i = 0; i < 26; i++) { g.strokeStyle = C[i % 7]; g.lineWidth = 7 + azar(i) * 16; g.lineCap = 'round'; const x = azar(i * 3.1) * T, y = T * 0.35 + azar(i * 5.7) * T * 0.6; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) g.quadraticCurveTo(x + (azar(i * 9 + k) - 0.2) * 150, y + (azar(i * 7 + k) - 0.5) * 130, x + (azar(i * 11 + k)) * 170, y + (azar(i * 13 + k) - 0.5) * 90); g.stroke(); } },
  teja: (g) => { for (let y = 0; y < T; y += 18) for (let x = (y / 18 % 2) * 7; x < T; x += 14) { const k = azar(x * 0.37 + y * 1.9); g.fillStyle = k > 0.5 ? `rgba(255,235,215,${(k - 0.5) * 0.4})` : `rgba(24,16,14,${(0.5 - k) * 0.6})`; g.fillRect(x, y, 13, 18); g.fillStyle = 'rgba(16,10,8,.42)'; g.fillRect(x, y + 15, 14, 3); g.fillRect(x + 13, y, 1.2, 18); } mugre(g, 12, 0.22); },
  tela: (g) => { g.fillStyle = 'rgba(20,20,22,.4)'; for (let x = 0; x < T; x += 64) g.fillRect(x, 0, 2.5, T); mugre(g, 26, 0.3); for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(210,214,216,.12)'; g.beginPath(); g.ellipse(azar(i) * T, azar(i * 3) * T, 20 + azar(i * 5) * 50, 12 + azar(i * 7) * 30, 0, 0, 7); g.fill(); } },
  escombro: (g) => { g.fillStyle = '#867a6e'; g.fillRect(0, 0, T, T); for (let i = 0; i < 2600; i++) { const k = azar(i * 1.1); g.fillStyle = k < 0.45 ? ['#9a7462', '#86665a', '#a88a78'][i % 3] : k < 0.8 ? ['#b5aa9a', '#9a9084', '#cfc6b6'][i % 3] : '#3a332e'; g.save(); g.translate(azar(i * 2.3) * T, azar(i * 3.7) * T); g.rotate(azar(i) * 3); g.fillRect(0, 0, 5 + azar(i * 5) * 15, 4 + azar(i * 7) * 7); g.restore(); } for (let i = 0; i < 26; i++) { g.strokeStyle = '#3d2c22'; g.lineWidth = 4; g.beginPath(); const x = azar(i * 31) * T, y = azar(i * 37) * T; g.moveTo(x, y); g.lineTo(x + azar(i) * 90 - 45, y + azar(i * 3) * 90 - 45); g.stroke(); } },
  huerto: (g) => { g.fillStyle = '#7d6a4e'; g.fillRect(0, 0, T, T); for (let x = 0; x < T; x += 32) for (let y = 0; y < T; y += 22) { g.fillStyle = ['#5f8240', '#6f9148', '#4d6f38'][(x / 32 + (y / 66 | 0)) % 3]; g.beginPath(); g.ellipse(x + 16, y + 11, 11 + azar(x + y) * 4, 9, 0, 0, 7); g.fill(); } },
};

/** Todas en una pila: la ciudad entera se dibuja con un solo material. La capa 0 es lisa. */
export function pila() {
  const n = ['liso', ...Object.keys(LAMINAS)], datos = new Uint8Array(T * T * 4 * n.length).fill(255);
  n.slice(1).forEach((k, i) => { const [c, g] = lienzo(); LAMINAS[k](g); const [, q] = lienzo(); q.clearRect(0, 0, T, T); q.setTransform(1, 0, 0, -1, 0, T); q.drawImage(c, 0, 0); datos.set(q.getImageData(0, 0, T, T).data, (i + 1) * T * T * 4); });
  const t = new THREE.DataArrayTexture(datos, T, T, n.length); Object.assign(t, { format: THREE.RGBAFormat, colorSpace: THREE.SRGBColorSpace, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, anisotropy: 4, needsUpdate: true });
  return { textura: t, capa: Object.fromEntries(n.map((k, i) => [k, i])) };
}

/** Datos comunes: cuánta nieve hay y lo pelados que están los árboles. */
export const nieve = { value: 0 }, pelado = { value: 0 }, color = { value: 0.6 };
/** Nieve sobre todo lo que mira hacia arriba y, si se pide, huecos por los que se ve. Va encima de conDetalle, que ya trae la posición y la orientación. */
export function conNieve(m, huecos = false, clave = '') {
  const antes = m.onBeforeCompile, k = m.customProgramCacheKey?.bind(m);
  m.onBeforeCompile = (s, r) => {
    antes?.call(m, s, r); s.uniforms.nieve = nieve; s.uniforms.viveza = color; if (huecos) s.fragmentShader = s.fragmentShader.replace('diffuseColor.rgb *= tx.rgb;', 'if (tx.a < .5) discard; diffuseColor.rgb *= tx.rgb;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float nieve, viveza;').replace('#include <alphatest_fragment>', `#include <alphatest_fragment>
      diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(.33, .52, .15))) * vec3(1.03, 1., .95), diffuseColor.rgb, viveza);
      if (nieve > .01) { float a = smoothstep(.35, .8, abs(vNormalM.y)), r = ruido(vMundo.xz * .16) * .6 + ruido(vMundo.xz * .9) * .4; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.80, .84, .90), a * smoothstep(1. - nieve, 1.35 - nieve, r + .15) * ${clave === 'calle' ? '.4' : '.86'}); }`);
  };
  m.customProgramCacheKey = () => `${k ? k() : ''}-nieve${huecos}${clave}`; return m;
}
