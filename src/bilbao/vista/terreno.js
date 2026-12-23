// El monte, la ría y los árboles. La tierra se dibuja con el mismo relieve que usan las reglas; en las minas se rebaja y se pone encima un tajo escalonado.
import * as THREE from 'three';
import { conDetalle, cielo, noche, reloj } from '../../vista/detalle.js';
import { arboles, matHojas } from '../../vista/arboles.js';
import { ondas } from '../../vista/texturas.js';
import { azar } from './taller.js';

const RUIDO = 'float az2(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); } float ru2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(az2(i), az2(i + vec2(1., 0.)), f.x), mix(az2(i + vec2(0., 1.)), az2(i + 1.), f.x), f.y); }';
const lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), suave = (a, b, v) => { const t = lim((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const R_MINA = (n) => 40 + n * 22;
/** Distancia al centro de la mina con el borde irregular. */
const hondo = (M, x, y) => { const w = Math.atan2(y - M.y, x - M.x); return Math.hypot(x - M.x, y - M.y) + 8 * Math.sin(w * 3 + M.x) + 4 * Math.sin(w * 7 + M.y); };

function material() { // prado, helecho, roca en lo empinado y barro en la orilla, sin texturas
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vM; varying float vLlano;').replace('#include <project_vertex>', '#include <project_vertex>\nvM = (modelMatrix * vec4(transformed, 1.)).xyz; vLlano = normal.y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vM; varying float vLlano; ${RUIDO}`).replace('#include <color_fragment>', `#include <color_fragment>
      float lejos = distance(vM, cameraPosition), c1 = 1. - smoothstep(120., 900., lejos), c2 = 1. - smoothstep(30., 260., lejos), a = ru2(vM.xz * .011), b = ru2(vM.xz * .05 + 7.), c = ru2(vM.xz * .42), d = ru2(vM.xz * 2.3), rojo = smoothstep(1.25, 1.9, diffuseColor.r / max(diffuseColor.g, .001));
      vec2 pc = vM.xz / 62. + vec2(a, b) * .55, ic = floor(pc), fc = fract(pc); float d1 = 9., d2 = 9., tono = 0.; for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(float(i), float(j)), o = vec2(az2(ic + g), az2(ic + g + 31.7)), r = g + o - fc; float q = max(abs(r.x), abs(r.y)) * .6 + length(r) * .4; if (q < d1) { d2 = d1; d1 = q; tono = az2(ic + g + 9.3); } else if (q < d2) d2 = q; }
      float vega = (1. - smoothstep(70., 130., vM.y)) * smoothstep(3., 7., vM.y) * smoothstep(.93, .98, vLlano), linde = (1. - smoothstep(.02, .075, d2 - d1 - (c - .5) * .04)) * vega; vec3 verde = diffuseColor.rgb * mix(vec3(.74, .86, .74), vec3(1.2, 1.06, .9), a * .6 + b * .4);
      verde = mix(verde, verde * (tono < .22 ? vec3(1.45, 1.12, .72) : tono < .4 ? vec3(.74, .84, .74) : tono > .88 ? vec3(1.5, 1.02, .85) : vec3(1.02)), vega * .75 * (1. - rojo)); verde = mix(verde, vec3(.035, .055, .022), linde * .55 * (1. - rojo)); verde = mix(verde, vec3(.205, .17, .075) * (.8 + c * .5), smoothstep(.56, .78, b * .6 + a * .4) * .42 * (1. - rojo));
      verde *= 1. + c1 * (c - .5) * .42 + c2 * (d - .5) * .5; float roca = smoothstep(.86, .70, vLlano + (c - .5) * .12); vec3 piedra = mix(vec3(.23, .215, .175), vec3(.27, .115, .06), rojo) * (.7 + c * .5 + c2 * (d - .5) * .4) * (.88 + .2 * step(.5, fract(vM.y * .42 + c * .6)));
      diffuseColor.rgb = mix(verde, piedra, roca * .75); float orilla = 1. - smoothstep(.9, 2.1, vM.y + (b - .5) * .9 + (c - .5) * .7); diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.19, .165, .115), vec3(.10, .095, .07), smoothstep(.9, .1, vM.y)) * (.8 + c * .4), orilla);`);
  }; return m;
}
export class Suelo {
  constructor(L) {
    this.L = L; const T = this.T = L.T; this.grupo = new THREE.Group(); this.minas = new Map(); const B = 24; this.nx = T.nx + 2; this.ny = T.ny + 2; void B; // un reborde lejano para que el mundo no acabe a cuchillo
    const n = this.nx * this.ny, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), idx = []; this.hv = T.h.slice(); const K = new THREE.Color();
    for (let j = 0; j < this.ny; j++) for (let i = 0; i < this.nx; i++) { const a = lim(i - 1, 0, T.nx - 1), b = lim(j - 1, 0, T.ny - 1), k = j * this.nx + i, h = T.h[b * T.nx + a], f = (i === 0 || i === this.nx - 1 || j === 0 || j === this.ny - 1); pos.set([T.x0 + a * T.p + (i === 0 ? -5000 : i === this.nx - 1 ? 5000 : 0), f && (h > 0 || T.y0 + b * T.p < 900) ? Math.max(h, 0) * .6 + 90 + 45 * Math.sin(a * .13 + b * .17) : h, -(T.y0 + b * T.p + (j === 0 ? -5000 : j === this.ny - 1 ? 5000 : 0))], k * 3); const q = suave(20, 150, h); K.set('#5b7138').lerp(new THREE.Color('#6a6c40'), q).multiplyScalar(this.sombra(a, b)); col.set([K.r, K.g, K.b], k * 3); }
    for (let j = 0; j + 1 < this.ny; j++) for (let i = 0; i + 1 < this.nx; i++) { const a = j * this.nx + i, b = a + 1, c = a + this.nx, d = c + 1; idx.push(a, b, c, b, d, c); }
    const g = this.g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); this.mat = material(); this.malla = new THREE.Mesh(g, this.mat); this.malla.receiveShadow = true; this.malla.castShadow = true; this.malla.frustumCulled = false; this.grupo.add(this.malla);
    this.ondas = ondas(); this.sucio = { value: 0 }; const x0 = -8000, x1 = T.x1, y0 = T.y0, y1 = 8000, a = new THREE.PlaneGeometry(x1 - x0, y1 - y0); a.rotateX(-Math.PI / 2); a.translate((x0 + x1) / 2, 0, -(y0 + y1) / 2); { const u = a.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * (x1 - x0) / 34, u.getY(i) * (y1 - y0) / 34); }
    const w = this.agua = new THREE.MeshStandardMaterial({ color: '#41605f', normalMap: this.ondas, normalScale: new THREE.Vector2(.2, .2), roughness: .2, metalness: 0 });
    w.onBeforeCompile = (s) => { Object.assign(s.uniforms, { cAlto: cielo.alto, cBajo: cielo.bajo, noche, reloj, sucio: this.sucio }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vM;').replace('#include <project_vertex>', '#include <project_vertex>\nvM = (modelMatrix * vec4(transformed, 1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vM; uniform vec3 cAlto, cBajo; uniform float noche, reloj, sucio; ${RUIDO}`).replace('#include <color_fragment>', '#include <color_fragment>\nfloat mar = smoothstep(500., 1500., -vM.z) , m1 = ru2(vM.xz * .008 + reloj * .01), m2 = ru2(vM.xz * .05 - reloj * .03); diffuseColor.rgb = mix(mix(vec3(.105, .125, .085), vec3(.17, .10, .055), sucio * (.5 + m1 * .7)), vec3(.03, .105, .125), mar * .9) * (.82 + m1 * .26 + m2 * .14);')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ vec3 V = normalize(cameraPosition - vM); float roce = pow(1. - max(V.y, 0.), 3.); vec3 N = normalize(vec3(ru2(vM.xz * .35 + reloj * .3) - .5, 5., ru2(vM.xz * .31 - reloj * .26) - .5)); vec3 R = reflect(-V, N); totalEmissiveRadiance += mix(cBajo, cAlto, pow(max(R.y, 0.), .5)) * (.09 + .52 * roce) * (1. - noche * .3) * (1. - .55 * sucio * (1. - smoothstep(500., 1500., -vM.z))); }'); };
    this.mar = new THREE.Mesh(a, w); this.mar.position.y = 0; this.mar.receiveShadow = true; this.mar.frustumCulled = false; this.grupo.add(this.mar);
    this.formas = arboles(); this.hojas = matHojas(); this.arboles = [];
  }
  /** Sombra pintada: ladera a contraluz más oscura y vaguadas hondas, para que el monte se lea con cielo gris. */
  sombra(i, j) { const T = this.T, h = (a, b) => T.h[lim(b, 0, T.ny - 1) * T.nx + lim(a, 0, T.nx - 1)], dx = (h(i + 2, j) - h(i - 2, j)) / (4 * T.p), dy = (h(i, j + 2) - h(i, j - 2)) / (4 * T.p), m = (h(i + 7, j) + h(i - 7, j) + h(i, j + 7) + h(i, j - 7) + h(i + 5, j + 5) + h(i - 5, j - 5) + h(i + 5, j - 5) + h(i - 5, j + 5)) / 8; return lim(1 + (dx * .75 - dy * .75) * 1.7 + (h(i, j) - m) * .028, .5, 1.5); }
  /** Rebaja el terreno donde hay mina y encima pone el tajo en escalones, rojo. */
  mina(M, n) {
    const v = this.minas.get(M.id); if (v?.n === n) return; const T = this.T; if (v) { this.grupo.remove(v.m); v.m.geometry.dispose(); }
    if (n) {
      const R = R_MINA(n), paso = 2, N = Math.ceil((R + 30) / paso) * 2, banco = 10.5, salto = 4.4, H0 = T.altura(M.x, M.y), pos = [], col = [], idx = [], K = new THREE.Color(), tonos = ['#7b4a36', '#6a3f30', '#86563c', '#5f3a2f'];
      for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const x = M.x + (i - N / 2) * paso, y = M.y + (j - N / 2) * paso, d = hondo(M, x, y) + (azar(i * 7 + j * 13) - .5) * 1.4, h = T.altura(x, y), t = lim((R - d) / banco, 0, 2 + n), f = Math.floor(t), g = f + suave(0, .3, t - f), suelo = h + (H0 - h) * Math.min(1, t / 3) - g * salto; const dentro = d < R + 2; pos.push(x, dentro ? Math.min(h + .1, suelo) : h + (d < R + 16 ? .14 : -.4), -y); const u = dentro ? 1 : 1 - suave(R + 2, R + 9, d); K.set('#5b7138').multiplyScalar(this.sombra(Math.round((x - T.x0) / T.p), Math.round((y - T.y0) / T.p))).lerp(new THREE.Color(tonos[(f + Math.floor(azar(Math.floor(i / 5) * 3 + Math.floor(j / 5) * 11) * 2)) % 4]), u); if (dentro && t - f < .3 && f < 2 + n) K.multiplyScalar(.62); col.push(K.r, K.g, K.b); }
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + 1, c = a + N + 1, d = c + 1; if (hondo(M, M.x + (i - N / 2 + .5) * paso, M.y + (j - N / 2 + .5) * paso) > R + 16) continue; idx.push(a, b, c, b, d, c); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, this.mat); m.receiveShadow = m.castShadow = true; this.grupo.add(m); this.minas.set(M.id, { n, m, M, R });
    } else this.minas.delete(M.id);
    const p = this.g.attributes.position; this.hv.set(T.h); for (const { M: q, R } of this.minas.values()) for (let y = q.y - R - 20; y <= q.y + R + 20; y += T.p) for (let x = q.x - R - 20; x <= q.x + R + 20; x += T.p) { const i = Math.round((x - T.x0) / T.p), j = Math.round((y - T.y0) / T.p); if (i < 0 || j < 0 || i >= T.nx || j >= T.ny || hondo(q, T.x0 + i * T.p, T.y0 + j * T.p) > R) continue; this.hv[j * T.nx + i] = Math.min(T.h[j * T.nx + i], T.altura(q.x, q.y)) - 34; }
    for (let j = 0; j < T.ny; j++) for (let i = 0; i < T.nx; i++) p.setY((j + 1) * this.nx + i + 1, this.hv[j * T.nx + i]); p.needsUpdate = true; this.g.computeVertexNormals(); this.g.attributes.normal.needsUpdate = true;
  }
  /** Bosques en las laderas, y claros donde hay calles, caminos, minas y casas. */
  plantar(ocupa, sueltos, cuanto = 1) {
    const T = this.T, L = [], S = 19; for (let x = T.x0 + 8; x < T.x1; x += S) for (let y = T.y0 + 8; y < T.y1; y += S) {
      const n = x * .37 + y * 1.71, X = x + (azar(n) - .5) * S * 1.1, Y = y + (azar(n * 1.3) - .5) * S * 1.1, h = T.altura(X, Y); if (h < 2.6) continue; const b = .5 + .5 * Math.sin(X * .0061 + 1.3) * Math.cos(Y * .0073) + .28 * Math.sin(X * .021 + Y * .017) + .12 * (h > 30 ? 1 : 0) - (h < 8 ? .22 : 0); if (azar(n * 2.1) > lim((b - .3) * 2.1, .05, .95) * cuanto) continue; if (ocupa(X, Y)) continue;
      L.push([X, Y, h - .3, 5.5 + azar(n * 3.7) * 5, h > 60 && azar(n) < .4 ? 'pino' : 'arbol', n]); if (b > .62 && azar(n * 5) < .7 * cuanto) { const u = X + 7 * azar(n * 7) + 3, w = Y + 8 * azar(n * 9) - 4, z = T.altura(u, w); if (z > 2.6 && !ocupa(u, w)) L.push([u, w, z - .3, 5 + azar(n * 4) * 5, 'arbol', n + 1]); }
    }
    for (const [x, y, h, e] of sueltos) L.push([x, y, h, e, 'arbol', x]);
    for (const { m } of this.arboles) { this.grupo.remove(m); m.dispose(); } this.arboles = []; const C = new Map(), D = 380; for (const a of L) { const k = `${a[4]},${Math.floor(a[0] / D)},${Math.floor(a[1] / D)}`; (C.get(k) ?? C.set(k, []).get(k)).push(a); }
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), tinte = new THREE.Color();
    for (const [k, l] of C) { const tipo = k.split(',')[0], m = new THREE.InstancedMesh(this.formas[`${tipo}-lejos`], this.hojas, l.length); let sx = 0, sy = 0; l.sort((a, b) => azar(a[5] * 11) - azar(b[5] * 11)); l.forEach(([x, y, h, e, , n], j) => { sx += x; sy += y; q.setFromAxisAngle(Y, n * 2.4); m.setMatrixAt(j, M.compose(new THREE.Vector3(x, h, -y), q, new THREE.Vector3(e, e * (.9 + azar(n) * .25), e))); m.setColorAt(j, tinte.setHSL(.22 + azar(n * 3) * .08, .2, .42 + azar(n * 5) * .26)); }); m.castShadow = true; m.computeBoundingSphere(); this.grupo.add(m); this.arboles.push({ m, tipo, n: l.length, x: sx / l.length, z: -sy / l.length }); } this.cuantos = L.length;
  }
  cerca(c) { for (const { m, tipo, x, z, n } of this.arboles) { const d = Math.hypot(c.x - x, c.y * .8, c.z - z), g = this.formas[d < 380 ? tipo : `${tipo}-lejos`]; m.count = Math.ceil(n * (d < 900 ? 1 : Math.max(.34, 1 - (d - 900) / 1500))); if (m.geometry !== g) m.geometry = g; } }
  mover(dt) { this.ondas.offset.x += dt * .012; this.ondas.offset.y += dt * .006; }
}
void conDetalle;
