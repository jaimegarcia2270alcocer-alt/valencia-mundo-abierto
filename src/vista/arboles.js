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
        float hoja3(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        if (vHoja > .2) {
          float cerca = 1. - smoothstep(160., 520., vLejos), a = hoja3(floor(vL * 3.4)), b = hoja3(floor(vL * 7.5 + 31.));
          diffuseColor.rgb *= mix(1., .62 + .5 * a + .36 * b, cerca);
          vec3 mira = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition)));
          float filo = abs(dot(mira, normalize(vViewPosition))); if (vHoja > .8 && cerca > .02 && filo < .55 * b * cerca) discard;
          if (vHoja < .8 && cerca > .02 && fract(length(vL.xz) * 2.6 + vL.y * 1.2) < .22 * cerca) discard;
        }`)
      .replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;');
  };
  m.customProgramCacheKey = () => 'hojas';
  return m;
}
