// Los árboles, hechos por código: copas de hojas con el borde deshilachado que se mecen con el viento.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { reloj } from './detalle.js';

const azar = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

/** Pone color y dice cuánto es hoja (0 tronco, 1 hoja) para que el dibujo sepa qué deshilachar. */
function vestir(g, color, hoja) {
  g = g.index ? g.toNonIndexed() : g; const n = g.attributes.position.count, c = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { const k = color(g.attributes.position.getX(i), g.attributes.position.getY(i), g.attributes.position.getZ(i)); c.set([k.r, k.g, k.b, hoja], i * 4); }
  g.setAttribute('color', new THREE.BufferAttribute(c, 4)); g.deleteAttribute('uv'); return g;
}

/** Masa de hojas: una bola abollada con la luz repartida como si toda la copa fuera una. */
function mata(x, y, z, r, semilla, copa, verde, fino, chata = 1) {
  const g = new THREE.IcosahedronGeometry(1, fino), p = g.attributes.position, nor = new Float32Array(p.count * 3), v = new THREE.Vector3(), C = new THREE.Vector3(...copa), base = new THREE.Color(verde), claro = base.clone().lerp(new THREE.Color('#c9d676'), 0.32), oscuro = base.clone().multiplyScalar(0.5), sale = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize(); const b = 1 + 0.17 * Math.sin(v.x * 5 + semilla) * Math.sin(v.y * 6 + semilla * 2) + 0.12 * Math.sin(v.z * 9 + semilla * 3);
    v.multiplyScalar(r * b); v.y *= chata; p.setXYZ(i, x + v.x, y + v.y, z + v.z);
    v.set(p.getX(i), p.getY(i), p.getZ(i)).sub(C).normalize().multiplyScalar(0.65).add(new THREE.Vector3((p.getX(i) - x) / r, (p.getY(i) - y) / r, (p.getZ(i) - z) / r).multiplyScalar(0.5)); v.y += 0.12; v.normalize(); nor.set([v.x, v.y, v.z], i * 3);
  }
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  return vestir(g, (a, b) => { const k = THREE.MathUtils.clamp((b - y) / r * 0.5 + 0.5, 0, 1); return k > 0.5 ? sale.copy(base).lerp(claro, (k - 0.5) * 1.5) : sale.copy(oscuro).lerp(base, k * 2); }, 1);
}

function palo(a, b, r0, r1, color = '#7a5f44', n = 6) {
  const d = new THREE.Vector3().subVectors(b, a), g = new THREE.CylinderGeometry(r1, r0, d.length(), n, 1, true); g.translate(0, d.length() / 2, 0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); g.translate(a.x, a.y, a.z);
  const c = new THREE.Color(color); return vestir(g, () => c, 0);
}
const V = (x, y, z) => new THREE.Vector3(x, y, z);

function palmera() { // palmera datilera: tronco curvado y hojas que caen
  const piezas = [], pt = [V(0, 0, 0), V(0.025, 0.28, 0), V(0.05, 0.56, 0.01), V(0.06, 0.76, 0.015)], C = new THREE.Color();
  for (let i = 0; i < 3; i++) piezas.push(palo(pt[i], pt[i + 1], 0.034 - i * 0.004, 0.03 - i * 0.004, i % 2 ? '#8d7050' : '#826648', 7));
  piezas.push(mata(0.06, 0.755, 0.015, 0.045, 1, [0.06, 0.7, 0.015], '#9a7b3c', 0));
  const pos = [], nor = [], col = [];
  for (let i = 0; i < 17; i++) {
    const a = i * 2.39996, sube = 0.62 - (i / 17) * 0.95, L = 0.34 + azar(i) * 0.06, N = 5, eje = (t) => V(0.06 + Math.cos(a) * L * t, 0.765 + (Math.sin(sube) * t - 0.62 * t * t * (0.75 + azar(i + 3) * 0.3)) * L, 0.015 + Math.sin(a) * L * t), lado = V(-Math.sin(a), 0, Math.cos(a));
    for (let j = 0; j < N; j++) {
      const t0 = j / N, t1 = (j + 1) / N, an = (t) => 0.062 * Math.sin(Math.min(1, t * 1.25 + 0.12) * Math.PI) + 0.004, A = eje(t0), B = eje(t1);
      for (const q of [-1, 1]) {
        const cae = 0.45, a0 = A.clone().addScaledVector(lado, q * an(t0)).add(V(0, -an(t0) * cae, 0)), b0 = B.clone().addScaledVector(lado, q * an(t1)).add(V(0, -an(t1) * cae, 0));
        for (const [p, t] of [[A, t0], [a0, t0], [b0, t1], [A, t0], [b0, t1], [B, t1]]) { pos.push(p.x, p.y, p.z); const n = V(lado.x * q * 0.4 + Math.cos(a) * 0.25, 0.85, lado.z * q * 0.4 + Math.sin(a) * 0.25).normalize(); nor.push(n.x, n.y, n.z); C.set(i > 13 ? '#8a7a3c' : '#5c7d34').lerp(new THREE.Color('#9db557'), t * 0.6).multiplyScalar(p === A || p === B ? 0.7 : 1); col.push(C.r, C.g, C.b, 0.5); }
      }
    }
  }
  const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); h.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); h.setAttribute('color', new THREE.Float32BufferAttribute(col, 4));
  return mergeGeometries([...piezas, h]);
}

/** Cada árbol mide 1 de alto. Con «lejos» sale una versión de pocas piezas. */
function hacer(k, lejos) {
  const f = lejos ? 1 : 2;
  if (k === 'arbol') { // plátano de sombra / olmo
    const c = [0, 0.66, 0]; if (lejos) return mergeGeometries([palo(V(0, 0, 0), V(0, 0.4, 0), 0.04, 0.03, '#7a5f44', 4), mata(0, 0.66, 0, 0.33, 3, c, '#5f8534', 1)]);
    return mergeGeometries([palo(V(0, 0, 0), V(0.01, 0.4, 0), 0.04, 0.028), palo(V(0.01, 0.34, 0), V(0.14, 0.58, 0.05), 0.02, 0.01), palo(V(0.01, 0.34, 0), V(-0.13, 0.56, -0.06), 0.02, 0.01), mata(0.02, 0.74, 0, 0.235, 1, c, '#668c37', f), mata(0.17, 0.6, 0.06, 0.18, 2, c, '#5b8033', 1), mata(-0.16, 0.6, -0.08, 0.19, 4, c, '#628834', 1), mata(-0.02, 0.58, 0.17, 0.17, 5, c, '#5b8033', 1), mata(0.05, 0.6, -0.18, 0.17, 7, c, '#557a30', 1)]);
  }
  if (k === 'pino') { // pino carrasco/piñonero: copa ancha y plana
    const c = [0, 0.7, 0]; if (lejos) return mergeGeometries([palo(V(0, 0, 0), V(0, 0.62, 0), 0.032, 0.022, '#6e4f38', 4), mata(0, 0.78, 0, 0.36, 3, c, '#48692f', 1, 0.5)]);
    return mergeGeometries([palo(V(0, 0, 0), V(0.03, 0.62, 0), 0.034, 0.022, '#76543b'), palo(V(0.02, 0.45, 0), V(0.2, 0.7, 0.05), 0.016, 0.008, '#76543b'), palo(V(0.02, 0.5, 0), V(-0.18, 0.72, -0.06), 0.016, 0.008, '#76543b'), mata(0.02, 0.85, 0, 0.23, 1, c, '#527435', f, 0.55), mata(0.22, 0.76, 0.06, 0.19, 2, c, '#4b6c31', 1, 0.5), mata(-0.21, 0.77, -0.06, 0.2, 4, c, '#4f7033', 1, 0.5), mata(0, 0.75, 0.22, 0.17, 5, c, '#48692f', 1, 0.5), mata(0.03, 0.75, -0.23, 0.18, 6, c, '#456530', 1, 0.5)]);
  }
  if (k === 'cipres') return mergeGeometries([palo(V(0, 0, 0), V(0, 0.15, 0), 0.02, 0.02, '#6e4f38', 4), mata(0, 0.52, 0, 0.12, 2, [0, 0.45, 0], '#3f5f33', f - 1, 3.9)]);
  if (k === 'cana') return mergeGeometries([0, 1, 2, 3, 4].map((i) => mata(Math.cos(i * 2.4) * 0.3, 0.42, Math.sin(i * 2.4) * 0.3, 0.2, i, [0, 0.2, 0], '#8a9c4e', 0, 2.2))); // cañar de acequia
  const c = [0, 0.5, 0]; // naranjo: bola baja y espesa
  if (lejos) return mergeGeometries([mata(0, 0.55, 0, 0.46, 3, c, '#47702a', 1)]);
  return mergeGeometries([palo(V(0, 0, 0), V(0, 0.3, 0), 0.05, 0.04), mata(0, 0.6, 0, 0.4, 3, c, '#4b752c', 2, 0.95), mata(0.16, 0.42, 0.1, 0.27, 5, c, '#436a28', 1), mata(-0.17, 0.43, -0.08, 0.27, 6, c, '#436a28', 1)]);
}

export const ARBOLES = ['arbol', 'pino', 'palmera', 'naranjo', 'cipres', 'cana'];
export function arboles() {
  const m = {}; for (const k of ARBOLES) { m[k] = k === 'palmera' ? palmera() : hacer(k, false); m[`${k}-lejos`] = k === 'palmera' || k === 'cana' ? m[k] : hacer(k, true); }
  return m;
}

/** Racimos de hojas pintados: cuatro cuadros (hoja ancha, aguja, naranjo y ciprés) en una sola lámina. */
function lamina() {
  const T = 512, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = T * 2;
  for (let q = 0; q < 4; q++) {
    g.save(); g.translate((q % 2) * T, (q >> 1) * T); g.beginPath(); g.rect(4, 4, T - 8, T - 8); g.clip();
    const N = [430, 900, 380, 760][q];
    for (let i = 0; i < N; i++) {
      const a = azar(i + q * 900) * 6.283, r = Math.sqrt(azar(i * 3.3 + q * 70)) * T * 0.43, x = T / 2 + Math.cos(a) * r, y = T / 2 + Math.sin(a) * r, k = (i / N) * 0.55 + 0.45 * azar(i * 7.7), v = Math.round(105 + k * 150);
      g.save(); g.translate(x, y); g.rotate(azar(i * 5.1 + q) * 6.283); g.fillStyle = `rgb(${v},${v},${Math.round(v * 0.86)})`;
      if (q === 1) g.fillRect(-26, -1.6, 52, 3.2); else if (q === 3) { g.beginPath(); g.ellipse(0, 0, 13, 4.5, 0, 0, 7); g.fill(); } else { const L = q ? 21 : 25, A = q ? 9.5 : 13; g.beginPath(); g.moveTo(-L, 0); g.quadraticCurveTo(0, -A * 1.7, L, 0); g.quadraticCurveTo(0, A * 1.7, -L, 0); g.fill(); g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-L, 0); g.lineTo(L, 0); g.stroke(); }
      g.restore();
    }
    g.restore();
  }
  // lo transparente se rellena de color hoja: si queda negro, de lejos ensucia los bordes con puntos oscuros
  const W = T * 2, d = g.getImageData(0, 0, W, W).data, o = new Uint8Array(d.length); for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, j = ((W - 1 - y) * W + x) * 4, a = d[i + 3] / 255; o[j] = d[i] * a + 176 * (1 - a); o[j + 1] = d[i + 1] * a + 176 * (1 - a); o[j + 2] = d[i + 2] * a + 150 * (1 - a); o[j + 3] = d[i + 3]; }
  const t = new THREE.DataTexture(o, W, W); return Object.assign(t, { colorSpace: THREE.SRGBColorSpace, anisotropy: 8, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, needsUpdate: true });
}

const SOLEADO = new THREE.Color('#9c9a58');
/** Copa hecha de racimos: planchas de hojas repartidas por la forma de la copa, con la luz de una copa redonda. */
function fronda(bolas, tam, n, cuadro, verde, C) {
  const pos = [], nor = [], uv = [], col = [], base = new THREE.Color(verde), K = new THREE.Color(), q = new THREE.Quaternion(), cu = [(cuadro % 2) * 0.5, 0.5 - (cuadro >> 1) * 0.5];
  let i = 0; for (const [x, y, z, r, chata = 1] of bolas) for (let j = 0; j < n; j++, i++) {
    const u = azar(i * 1.7) * 2 - 1, a = azar(i * 2.9 + 1) * 6.283, s = Math.sqrt(1 - u * u), d = V(Math.cos(a) * s, u, Math.sin(a) * s), e = r * (0.62 + 0.42 * azar(i * 4.3)), p = V(x + d.x * e, y + d.y * e * chata, z + d.z * e), t = tam * (0.75 + 0.5 * azar(i * 6.1));
    q.setFromUnitVectors(V(0, 0, 1), d.clone().add(V(azar(i * 8.3) - 0.5, azar(i * 9.1) - 0.5, azar(i * 3.7) - 0.5).multiplyScalar(1.5)).normalize());
    const L = p.clone().sub(V(...C)).normalize().multiplyScalar(0.7).add(d.clone().multiplyScalar(0.5)).add(V(0, 0.18, 0)).normalize(), h = THREE.MathUtils.clamp((p.y - y) / (r * chata) * 0.5 + 0.5, 0, 1); K.copy(base).lerp(SOLEADO, Math.max(0, p.y - C[1]) * 0.5 * azar(i * 2.2)).multiplyScalar((0.5 + 0.62 * h) * (0.86 + 0.28 * azar(i * 5.9)));
    for (const [v, w] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { const m = V(v * t, w * t, 0).applyQuaternion(q).add(p); pos.push(m.x, m.y, m.z); nor.push(L.x, L.y, L.z); uv.push(cu[0] + (v * 0.5 + 0.5) * 0.5, cu[1] + (w * 0.5 + 0.5) * 0.5); col.push(K.r, K.g, K.b, 1); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return g;
}
const conUv = (g) => { if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g; };

/** Reparte los racimos de una copa: bolas sobre una forma ovalada, más pequeñas arriba, para que el perfil no salga redondo. */
function copa(y, ancho, alto, n, r, semilla, llano = 1) {
  const l = [[0, y, 0, r * 1.25, llano]];
  for (let i = 0; i < n; i++) { const u = 1 - (2 * i + 1) / n, s = Math.sqrt(1 - u * u), a = i * 2.39996 + semilla, k = 0.8 + 0.4 * azar(i * 3.1 + semilla); l.push([Math.cos(a) * s * ancho * k, y + u * alto * (u < 0 ? 0.72 : 1), Math.sin(a) * s * ancho * k, r * (0.8 + 0.45 * azar(i * 5.3 + semilla)) * (u > 0.6 ? 0.85 : 1), llano]); }
  return l;
}
/** El bulto oscuro de dentro: da cuerpo a la copa y tapa los huecos entre racimos. */
const bulto = (l, verde, k = 0.8) => l.map(([x, y, z, r, c = 1], i) => macizo(mata(x * 0.86, y, z * 0.86, r * k, i, [0, y, 0], verde, i ? 0 : 1, c)));
/** Lo mismo, visto de lejos: una sola pieza. */
const bola = (y, r, chata, verde, fino = 1) => macizo(mata(0, y, 0, r, 2, [0, y, 0], verde, fino, chata));
function macizo(g) { const c = g.attributes.color; for (let i = 0; i < c.count; i++) c.setW(i, 0.85); return g; } // 0,85: hoja sin recortar

/** Árboles de hojas sueltas. Las versiones lejanas llevan menos racimos y más grandes. */
export function frondosos() {
  const m = {}, junta = (...l) => mergeGeometries(l.flat().map(conUv)), R = '#6f5a45', P = '#6e5240';
  for (const [f, s, n, t] of [[0, '', 1, 1], [0, '-medio', 0.5, 1.36], [1, '-lejos', 0.19, 1.9]]) { // «medio»: la mitad de racimos, algo mayores; es la de cerca en los niveles normales
    const N = (x) => Math.max(3, Math.round(x * n)), lados = f ? 4 : 6;
    const A = copa(0.86, 0.25, 0.27, 9, 0.165, 1), B = copa(1.02, 0.3, 0.07, 8, 0.15, 2, 0.5), C = copa(0.62, 0.23, 0.2, 7, 0.23, 4);
    const ramas = (y0, y1, r, k, n) => Array.from({ length: f ? 2 : n }, (_, i) => { const a = i * 2.4 + 0.5; return palo(V(0, y0, 0), V(Math.cos(a) * r, y1 + 0.05 * (i % 2), Math.sin(a) * r), 0.019, 0.008, k, 4); });
    m[`arbol${s}`] = junta(palo(V(0, 0, 0), V(0.012, 0.52, 0), 0.036, 0.024, R, lados), ramas(0.44, 0.72, 0.17, R, 4), f ? bola(0.86, 0.34, 1, '#3c5226') : bulto(A, '#3c5226'), fronda(A, 0.098 * t, N(26), 0, '#697d4a', [0, 0.72, 0]));
    m[`pino${s}`] = junta(palo(V(0, 0, 0), V(0.03, 0.9, 0), 0.034, 0.02, P, lados), ramas(0.68, 0.95, 0.22, P, 4), f ? bola(1.02, 0.39, 0.36, '#2f4526') : bulto(B, '#2f4526'), fronda(B, 0.09 * t, N(28), 1, '#5c7647', [0, 0.8, 0]));
    m[`naranjo${s}`] = junta(palo(V(0, 0, 0), V(0, 0.4, 0), 0.045, 0.035, R, f ? 4 : 5), f ? bola(0.62, 0.36, 0.86, '#304a20') : bulto(C, '#304a20'), fronda(C, 0.135 * t, N(22), 2, '#4f6b3a', [0, 0.45, 0]));
    m[`cipres${s}`] = junta(palo(V(0, 0, 0), V(0, 0.2, 0), 0.02, 0.018, P, f ? 4 : 5), macizo(mata(0, 0.6, 0, 0.085, 2, [0, 0.5, 0], '#2c4227', f ? 0 : 1, 6)), fronda([[0, 0.24, 0, 0.085, 1.6], [0, 0.44, 0, 0.1, 1.6], [0, 0.66, 0, 0.09, 1.7], [0, 0.88, 0, 0.065, 2.2], [0, 1.06, 0, 0.035, 2.4]], 0.052 * t, N(38), 3, '#496541', [0, 0.45, 0]));
  }
  // muy lejos, y para las sombras: un bulto y diez planchas de hojas, unas cinco veces menos que la versión lejana
  const mota = (y, R, chata, tam, hoja, dentro, cuadro) => junta(bola(y, R, chata, dentro, 0), fronda([[0, y, 0, R * 0.95, chata]], tam, 11, cuadro, hoja, [0, y - 0.14, 0]));
  m['arbol-mota'] = mota(0.86, 0.37, 1, 0.23, '#697d4a', '#3c5226', 0); m['pino-mota'] = mota(1.02, 0.42, 0.38, 0.2, '#5c7647', '#2f4526', 1); m['naranjo-mota'] = mota(0.6, 0.39, 0.9, 0.25, '#4f6b3a', '#304a20', 2);
  m['cipres-mota'] = junta(macizo(mata(0, 0.6, 0, 0.1, 2, [0, 0.5, 0], '#2c4227', 0, 6)), fronda([[0, 0.35, 0, 0.09, 2], [0, 0.8, 0, 0.07, 3]], 0.12, 7, 3, '#496541', [0, 0.45, 0]));
  return m;
}
export function matFronda() {
  const m = matHojas(); const antes = m.onBeforeCompile; m.map = lamina(); m.alphaTest = 0.34; m.alphaToCoverage = true;
  m.onBeforeCompile = (s) => {
    antes(s); s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '\n#ifdef USE_MAP\n if (vHoja > .9) { vec4 tx = texture2D(map, vMapUv); diffuseColor.a *= tx.a * (1. + min(1.2, vLejos * .0022)); diffuseColor.rgb *= tx.rgb * 1.72; }\n#endif\n').replace('if (vHoja > .2) {', 'if (vHoja > .2 && vHoja < .9) {')
      // la luz que atraviesa las hojas
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nif (vHoja > .8) { reflectedLight.indirectDiffuse *= 1.35; reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(.38, .37, .18) * .5; }');
  };
  m.customProgramCacheKey = () => 'fronda'; return m;
}

/** Material de las hojas: borde roto, motas de luz y vaivén del viento. Con «frutas» salen naranjas. */
export function matHojas() {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    s.uniforms.reloj = reloj;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float reloj; varying vec3 vL; varying float vHoja, vLejos;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vHoja = color.a; vec3 sitio = vec3(0.); float talla = 1.;
        #ifdef USE_INSTANCING
          sitio = instanceMatrix[3].xyz; talla = length(instanceMatrix[1].xyz);
        #endif
        float viento = sin(reloj * 1.3 + sitio.x * .05 + sitio.z * .04 + position.y * 2.) * .5 + sin(reloj * 2.9 + sitio.x * .4 + position.x * 5.) * .22;
        transformed.xz += viento * position.y * position.y * .022; vL = position * talla;`)
      .replace('#include <project_vertex>', '#include <project_vertex>\nvLejos = -mvPosition.z;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vL; varying float vHoja, vLejos;
        float hz(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
        float hoja3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec2 e = vec2(0., 1.); return mix(mix(mix(hz(i), hz(i + e.yxx), f.x), mix(hz(i + e.xyx), hz(i + e.yyx), f.x), f.y), mix(mix(hz(i + e.xxy), hz(i + e.yxy), f.x), mix(hz(i + e.xyy), hz(i + e.yyy), f.x), f.y), f.z); } // manchas redondas, no a cuadros`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        if (vHoja < .9) diffuseColor.a = 1.; // tronco y masa de dentro: macizos
        if (vHoja > .2) {
          float cerca = 1. - smoothstep(160., 520., vLejos), a = hoja3(vL * 2.1), b = hoja3(vL * 4.6 + 31.);
          diffuseColor.rgb *= mix(1., .62 + .5 * a + .36 * b, cerca);
          if (vHoja < .8 && cerca > .02 && fract(length(vL.xz) * 2.6 + vL.y * 1.2) < .22 * cerca) discard;
        }`)
      .replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;');
  };
  m.customProgramCacheKey = () => 'hojas';
  return m;
}
