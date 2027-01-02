// La huerta: un mosaico de campos calculado con la misma cuenta en la tarjeta gráfica (el color del suelo, nítido a cualquier
// distancia) y aquí (los cultivos con volumen que crecen alrededor de donde se mira).
import * as THREE from 'three';
import { reloj } from './detalle.js';
import { enMuelle } from '../simulacion/vias.js';

const M = 420; // lado de cada partida de campos, en metros
const mezcla = (a, b) => { let h = (Math.imul(a, 374761393) + Math.imul(b, 668265263)) >>> 0; h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return (h ^ (h >>> 16)) >>> 0; };
// tipo de cultivo según un número del 0 al 15
const TIPOS = [0, 0, 1, 2, 2, 2, 3, 3, 4, 5, 5, 0, 1, 6, 2, 4];
// 0 huerta clara, 1 huerta oscura, 2 naranjos, 3 tierra labrada, 4 trigo, 5 chufa, 6 barbecho, 7 arroz
const COLOR = ['#7d9049', '#5d7a3c', '#7d8549', '#9a7c55', '#bda768', '#8b9f4c', '#9b9560', '#86a05e'], SURCO = ['#5e6f35', '#465e2c', '#6d7a40', '#83643f', '#ab9450', '#6d8a38', '#8c8850', '#7f9f96'];
const vec = (c) => { const k = new THREE.Color(c); return `vec3(${[k.r, k.g, k.b].map((v) => v.toFixed(4)).join()})`; };

/** Dónde acaba el arrozal por el oeste: más allá, naranjos y huerta. Es la misma cuenta en la tarjeta gráfica. */
const suave = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const esArrozal = (x, y) => y < -2150 + 160 * Math.sin(x * 0.002) && x > -2700 + 2100 * suave(-11000, -6500, y) - 9000 * suave(-5600, -4300, y) + 120 * Math.sin(y * 0.004);

export const CAMPOS = `
uniform vec3 arrozA, arrozB;
uint mezclaH(uint a, uint b) { uint h = a * 374761393u + b * 668265263u; h = (h ^ (h >> 13)) * 1274126177u; return h ^ (h >> 16); }
const vec3 CULTIVO[8] = vec3[8](${COLOR.map(vec).join()});
const vec3 SURCO[8] = vec3[8](${SURCO.map(vec).join()});
const int TIPO[16] = int[16](${TIPOS.join()});
vec3 campos(vec2 p, float lejos) { // p en metros del mapa (este, norte)
  vec2 q = p + vec2(64. * sin(p.y * .0021 + 1.) + 22. * sin(p.y * .0057), 58. * sin(p.x * .0019 + 2.) + 20. * sin(p.x * .0061));
  ivec2 b = ivec2(floor(q / ${M}.)); vec2 r = q - vec2(b) * ${M}.; uint h = mezclaH(uint(b.x), uint(b.y));
  float camino = min(min(r.x, r.y), min(${M}. - r.x, ${M}. - r.y));
  if ((h & 1u) == 1u) r = r.yx;
  float w = ${M}. / float(5u + (h >> 1) % 5u); float c = floor(r.x / w); uint hc = mezclaH(h, uint(c));
  float l = ${M}. / float(3u + hc % 4u); float f = floor(r.y / l); uint hp = mezclaH(hc, uint(f));
  bool arrozal = p.y < -2150. + 160. * sin(p.x * .002) && p.x > -2700. + 2100. * smoothstep(-11000., -6500., p.y) - 9000. * smoothstep(-5600., -4300., p.y) + 120. * sin(p.y * .004);
  int t = arrozal ? (hp % 9u == 0u && p.y > -5600. ? 0 : 7) : TIPO[hp % 16u];
  float x = r.x - c * w, y = r.y - f * l, borde = min(min(x, w - x), min(y, l - y)), px = max(lejos * .0011, .05);
  float paso = t == 2 ? 5.5 : t == 7 ? 9. : t == 4 ? 1.3 : 2.4, raya = .5 + .5 * cos(x / paso * 6.2832);
  if (t == 2) raya *= .5 + .5 * cos(y / 5.5 * 6.2832);
  float ver = 1. - smoothstep(paso * .16, paso * .55, px);
  vec3 col = mix(t == 7 ? arrozB : SURCO[t], t == 7 ? arrozA : CULTIVO[t], mix(.62, raya, ver * .85)) * (.86 + float((hp >> 8) & 255u) / 255. * .3);
  col = mix(vec3(.105, .15, .045), col, smoothstep(.7 - px, 1.5 + px, borde)); // lindes con hierba
  bool acequia = (h >> 5) % 3u == 0u;
  col = mix(acequia ? vec3(.10, .17, .15) : vec3(.42, .33, .20), col, smoothstep(2. - px, 2.8 + px, camino));
  return col;
}`;

/** Campo que hay en un punto del mapa: tipo, esquinas y dirección de los surcos. */
const alabeo = (x, y) => [x + 64 * Math.sin(y * 0.0021 + 1) + 22 * Math.sin(y * 0.0057), y + 58 * Math.sin(x * 0.0019 + 2) + 20 * Math.sin(x * 0.0061)];
function desalabeo(u, v) { let x = u, y = v; for (let i = 0; i < 7; i++) { const [a, b] = alabeo(x, y); x += u - a; y += v - b; } return [x, y]; }

function* parcelas(bi, bj) {
  const h = mezcla(bi, bj), n = 5 + ((h >>> 1) % 5), w = M / n, gira = h & 1;
  for (let c = 0; c < n; c++) {
    const hc = mezcla(h, c), m = 3 + (hc % 4), l = M / m;
    for (let f = 0; f < m; f++) yield { t: TIPOS[mezcla(hc, f) % 16], h: mezcla(hc, f), w, l, en: (x, y) => { const a = c * w + x, b = f * l + y; return desalabeo(bi * M + (gira ? b : a), bj * M + (gira ? a : b)); } };
  }
}

const ALTO = { 0: 0.45, 1: 0.7, 4: 0.8, 5: 0.6 }, VERDE = { 0: ['#718c3c', '#647f35'], 1: ['#4f7030', '#44642c'], 4: ['#b59c58', '#a88f4e'], 5: ['#7c993f', '#87a346'] };

/** Cultivos con volumen alrededor de la vista. Todo son dos dibujos repetidos: el surco y el naranjo. */
export class Huerta {
  constructor(naranjo, matArbol, mapa) {
    this.muro = (mapa.muralla?.lienzos ?? []).flatMap(([, pts]) => pts);
    this.grupo = new THREE.Group(); this.mapa = mapa; this.radio = 520; this.sitio = null;
    const g = new THREE.BufferGeometry(), pos = [], nor = [], N = 10; // un surco de 1 m de largo, con el lomo ondulado
    const alto = (i) => 0.75 + 0.25 * Math.sin(i * 2.4), ancho = (i) => 0.42 + 0.08 * Math.sin(i * 3.7);
    for (let i = 0; i < N; i++) for (const q of [-1, 1]) {
      const a = [q * ancho(i), 0, i / N], b = [q * ancho(i + 1), 0, (i + 1) / N], c = [0, alto(i + 1), (i + 1) / N], d = [0, alto(i), i / N], L = q > 0 ? [a, c, b, a, d, c] : [a, b, c, a, c, d];
      for (const v of L) { pos.push(...v); nor.push(q * 0.55, 0.84, 0); }
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    const mat = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.NotEqualStencilFunc });
    mat.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vM; varying float vAlto;').replace('#include <project_vertex>', '#include <project_vertex>\nvM = (modelMatrix * instanceMatrix * vec4(transformed, 1.)).xyz; vAlto = position.y;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vM; varying float vAlto; float az(vec3 p) { p = fract(p * .3183 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); } float az3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec2 e = vec2(0., 1.); return mix(mix(mix(az(i), az(i + e.yxx), f.x), mix(az(i + e.xyx), az(i + e.yyx), f.x), f.y), mix(mix(az(i + e.xxy), az(i + e.yxy), f.x), mix(az(i + e.xyy), az(i + e.yyy), f.x), f.y), f.z); }')
        .replace('#include <color_fragment>', '#include <color_fragment>\nfloat lj = distance(vM, cameraPosition), cr = 1. - smoothstep(110., 320., lj), k = az3(vM * 1.1), ho = az3(vM * 3.1) * .6 + az3(vM * 6.3) * .4; diffuseColor.rgb *= (.42 + .72 * vAlto) * (.86 + .28 * k) * mix(1., .55 + .9 * ho, cr);');
    };
    this.surcos = new THREE.InstancedMesh(g, mat, 5200); this.naranjos = new THREE.InstancedMesh(naranjo, matArbol, 5200);
    for (const m of [this.surcos, this.naranjos]) { m.count = 0; m.frustumCulled = false; m.receiveShadow = true; m.setColorAt(0, new THREE.Color('#fff')); this.grupo.add(m); }
    this.lejanos = new THREE.InstancedMesh(naranjo, matArbol, 5200); Object.assign(this.lejanos, { count: 0, frustumCulled: false, receiveShadow: true, castShadow: true }); this.lejanos.setColorAt(0, new THREE.Color('#fff')); this.grupo.add(this.lejanos); this.naranjos.castShadow = true; // y en el modo realista, los setos y árboles de las lindes
    this.linde = new THREE.InstancedMesh(naranjo, matArbol, 4600); this.linde.count = 0; this.linde.frustumCulled = false; this.linde.castShadow = this.linde.receiveShadow = true; this.linde.setColorAt(0, new THREE.Color('#fff')); this.grupo.add(this.linde);
  }

  /** Vuelve a sembrar cuando la vista se aleja de lo sembrado o cambia la ciudad. */
  mover(red, x, y, distancia) {
    this.grupo.visible = this.radio > 0 && distancia < 1500; if (!this.grupo.visible) return false;
    if (this.hojas) this.naranjos.geometry = this.hojas[distancia > 480 ? 1 : 0]; // desde arriba no se distinguen las hojas
    const s = this.sitio; if (s && s.red === red && s.c === red.cambio && s.r === this.radio && s.lleno === this.lleno && Math.hypot(s.x - x, s.y - y) < 130) return false;
    this.sitio = { red, x, y, c: red.cambio, r: this.radio, lleno: this.lleno };
    const R = this.radio, [u, v] = alabeo(x, y), M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), e = new THREE.Vector3(), c = new THREE.Color();
    let a = 0, b = 0, z = 0; const [x0, y0, x1, y1] = this.mapa.limite, [cx, cy, cr] = this.mapa.casco, dentro = (P) => P[0] > x0 + 5 && P[0] < x1 - 5 && P[1] > y0 + 5 && P[1] < y1 - 5 && Math.hypot(P[0] - cx, P[1] - cy) > Math.min(cr, 125);
    const libre = (P) => dentro(P) && !enMuelle(this.mapa, P[0], P[1]) && !red.que(P[0], P[1]) && !intramuros(P[0], P[1]);
    const intramuros = (X, Z) => { let si = false; for (let i = 0, W = this.muro, j = W.length - 1; i < W.length; j = i++) if (W[i][1] > Z !== W[j][1] > Z && X < ((W[j][0] - W[i][0]) * (Z - W[i][1])) / (W[j][1] - W[i][1]) + W[i][0]) si = !si; return si; };
    const limpio = (P) => libre(P) && [[2.6, 0], [-2.6, 0], [0, 2.6], [0, -2.6]].every(([a, b]) => !red.que(P[0] + a, P[1] + b)); // ni en la acera ni pegado a una casa
    // ni surcos en los solares de detrás de las casas
    const solares = new Map(), CU = 48; for (const s of red.parcelas.values()) if ((s.n || s.obra) && s.z !== 4 && !s.f && Math.hypot(s.x - x, s.y - y) < R + 60) { const k = `${Math.floor(s.x / CU)},${Math.floor(s.y / CU)}`; if (!solares.has(k)) solares.set(k, []); solares.get(k).push(s); }
    const solar = (P) => { const a = Math.floor(P[0] / CU), b = Math.floor(P[1] / CU); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const s of solares.get(`${a + i},${b + j}`) ?? []) { const X = P[0] - s.x, Z = P[1] - s.y, c = Math.cos(s.r), n = Math.sin(s.r), u = X * c + Z * n, v = Z * c - X * n; if (Math.abs(u) < 21 && v > -14 && v < 39) return true; } return false; };
    const cerca = [];
    for (let i = Math.floor((u - R) / M); i <= Math.floor((u + R) / M); i++) for (let j = Math.floor((v - R) / M); j <= Math.floor((v + R) / M); j++) for (const f of parcelas(i, j)) {
      const m = f.en(f.w / 2, f.l / 2), d = Math.hypot(m[0] - x, m[1] - y); if (d < R && !esArrozal(m[0], m[1] - 40)) cerca.push([d, f]);
    }
    for (const [, f] of cerca.sort((A, B) => A[0] - B[0])) {
      if (f.t === 2) {
        for (let X = 5.5; X < f.w - 3; X += 5.5) for (let Z = 5.5; Z < f.l - 3 && b + z < 5200; Z += 5.5) {
          const P = f.en(X, Z), k = mezcla(f.h, X * 97 + Z * 13); if (k % 19 === 0 || !limpio(P)) continue;
          const lejos = Math.hypot(P[0] - x, P[1] - y) > 260, n = lejos ? this.lejanos : this.naranjos, i = lejos ? z++ : b++;
          n.setMatrixAt(i, M4.compose(p.set(P[0], 0, -P[1]), q.setFromAxisAngle(Y, k % 7), e.setScalar(3.9 + (k % 100) / 85))); n.setColorAt(i, c.setScalar(0.85 + ((k >>> 8) % 100) / 330));
        }
      } else if (ALTO[f.t]) {
        const paso = f.t === 4 ? 2.6 : 2.4, trozo = f.l > 90 ? 3 : 2, L = (f.l - 5) / trozo;
        for (let X = paso; X < f.w - 1.6; X += paso) for (let n = 0; n < trozo && a < 5200; n++) {
          const A = f.en(X, 2.5 + n * L), B = f.en(X, 2.5 + (n + 1) * L); const l = Math.hypot(B[0] - A[0], B[1] - A[1]), N = Math.ceil(l / 5); let cabe = true; for (let k = 0; k <= N && cabe; k++) { const Q = [A[0] + ((B[0] - A[0]) * k) / N, A[1] + ((B[1] - A[1]) * k) / N]; cabe = limpio(Q) && !solar(Q); } if (!cabe) continue;
          this.surcos.setMatrixAt(a, M4.compose(p.set(A[0], 0, -A[1]), q.setFromAxisAngle(Y, Math.atan2(B[0] - A[0], -(B[1] - A[1]))), e.set(f.t === 4 ? 2.5 : 1.7, ALTO[f.t], l))); this.surcos.setColorAt(a++, c.set(VERDE[f.t][n % 2]).multiplyScalar(0.9 + (f.h % 100) / 500));
        }
      }
    }
    let l = 0; if (this.lleno) for (const [, f] of cerca) for (const largo of [0, 1]) {
      const h = mezcla(f.h, 71 + largo), L = largo ? f.w : f.l; if (h % 7 > 5) continue; // unas lindes tienen seto y otras no
      for (let t = 1.5; t < L - 1 && l < 4600; t += 2.6) {
        const k = mezcla(h, Math.round(t * 10)), claro = Math.sin(t * 0.21 + h % 6) + Math.sin(t * 0.083 + h % 5); if (claro < -0.8 || k % 9 === 0) continue;
        const P = largo ? f.en(t, 0.3 + (k % 10) / 10) : f.en(0.3 + (k % 10) / 10, t); if (!limpio(P)) continue;
        const arbol = k % 11 === 0, s = arbol ? 5 + (k >>> 9) % 50 / 10 : 2 + ((k >>> 9) % 100) / 75; // el seto entierra el tronco y se queda en mata
        this.linde.setMatrixAt(l, M4.compose(p.set(P[0], arbol ? 0 : -s * 0.42, -P[1]), q.setFromAxisAngle(Y, k % 7), arbol ? e.setScalar(s) : e.set(s * 1.5, s * 1.15, s * 1.5))); this.linde.setColorAt(l++, c.set((k >>> 4) % 5 ? '#ffffff' : '#e8d9a0').multiplyScalar(0.72 + ((k >>> 15) % 100) / 260));
      }
    }
    this.linde.count = l;
    this.surcos.count = a; this.naranjos.count = b; this.lejanos.count = z;
    for (const m of [this.surcos, this.naranjos, this.lejanos, this.linde]) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
    return true;
  }
}

/** Matas de hierba alrededor de donde se mira, solo de cerca y en el modo realista. */
export class Hierba {
  constructor() {
    const g = new THREE.BufferGeometry(), pos = [], alt = [];
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.1 + 0.32 * ((i * 0.618) % 1), x = Math.cos(a) * r, z = Math.sin(a) * r, b = a + 1.1, h = 0.55 + 0.45 * ((i * 0.37) % 1), c = Math.cos(a * 1.7) * 0.22, d = Math.sin(a * 1.7) * 0.22; pos.push(x - Math.cos(b) * 0.05, 0, z - Math.sin(b) * 0.05, x + Math.cos(b) * 0.05, 0, z + Math.sin(b) * 0.05, x + c, h, z + d); alt.push(0, 0, h); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('alt', new THREE.Float32BufferAttribute(alt, 1)); g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
    const m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.NotEqualStencilFunc });
    m.onBeforeCompile = (s) => { s.uniforms.reloj = reloj; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float alt; uniform float reloj; varying float vAl;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAl = alt; vec3 st = instanceMatrix[3].xyz; transformed.x += sin(reloj * 1.7 + st.x * .13 + st.z * .09) * alt * alt * .16;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vAl;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= .55 + vAl * .85;').replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'); };
    this.malla = new THREE.InstancedMesh(g, m, 60000); this.malla.count = 0; this.malla.frustumCulled = false; this.malla.receiveShadow = true; this.malla.setColorAt(0, new THREE.Color('#fff'));
  }

  mover(red, x, y, d, si) {
    const lleno = si === 2; this.malla.visible = !!si && d < (lleno ? 700 : 480); if (!this.malla.visible) return;
    const s = this.sitio; if (s && s.red === red && s.c === red.cambio && s.lleno === lleno && Math.hypot(s.x - x, s.y - y) < 26) return; this.sitio = { red, x, y, c: red.cambio, lleno };
    const R = lleno ? 185 : 150, P = lleno ? 1.4 : 2, tope = lleno ? 60000 : 16000, M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), e = new THREE.Vector3(), c = new THREE.Color(), a = new THREE.Color('#7f8a4a'), b = new THREE.Color('#a89a5c'); let n = 0;
    for (let i = Math.floor((x - R) / P); i <= (x + R) / P; i++) for (let j = Math.floor((y - R) / P); j <= (y + R) / P && n < tope; j++) {
      const k = mezcla(i, j), u = i * P + (k % 97) / 48, v = j * P + ((k >>> 9) % 97) / 48, corro = Math.sin(u * 0.11 + Math.sin(v * 0.07) * 2) + Math.sin(v * 0.13 + 1.7); if ((k >>> 17) % 100 > (lleno ? 58 : 38) + corro * 26 || red.que(u, v) || enMuelle(red.mapa, u, v) || red.que(u + 2.4, v) === 2 || red.que(u - 2.4, v) === 2 || red.que(u, v + 2.4) === 2 || red.que(u, v - 2.4) === 2) continue; // ni en la calle ni encima de la acera
      const t = 0.45 + ((k >>> 5) % 60) / 70; this.malla.setMatrixAt(n, M4.compose(p.set(u, 0, -v), q.setFromAxisAngle(Y, k % 7), e.set(t * 1.5, t, t * 1.5))); this.malla.setColorAt(n++, c.copy(a).lerp(b, ((k >>> 13) % 100) / 100));
    }
    this.malla.count = n; this.malla.instanceMatrix.needsUpdate = true; this.malla.instanceColor.needsUpdate = true;
  }
}
