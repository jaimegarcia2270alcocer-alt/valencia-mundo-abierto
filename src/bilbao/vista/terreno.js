// El monte, la ría y los árboles. La tierra se dibuja con el mismo relieve que usan las reglas; en las minas se rebaja y se pone encima un tajo escalonado.
import * as THREE from 'three';
import { conDetalle, cielo, noche, reloj } from '../../vista/detalle.js';
import { Verde } from './verde.js';
import { ondas } from '../../vista/texturas.js';
import { azar } from './taller.js';

const RUIDO = 'float az2(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); } float ru2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(az2(i), az2(i + vec2(1., 0.)), f.x), mix(az2(i + vec2(0., 1.)), az2(i + 1.), f.x), f.y); }';
const lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), suave = (a, b, v) => { const t = lim((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const R_MINA = (n) => 40 + n * 22;
/** Distancia al centro de la mina con el borde irregular. */
const hondo = (M, x, y) => { const w = Math.atan2(y - M.y, x - M.x); return Math.hypot(x - M.x, y - M.y) + 8 * Math.sin(w * 3 + M.x) + 4 * Math.sin(w * 7 + M.y); };

/** Cuánto detalle lleva el suelo: 0 llano, 1 con bulto, 2 con todo. */
export const FINO = { value: 0 };
/** Rectángulo del plano sin suelo: el dique seco. */
export const HUECO = { value: new THREE.Vector4(9e5, 9e5, 9e5, 9e5) };
/** Otro igual: el dique de Olabeaga. */
export const HUECO2 = { value: new THREE.Vector4(9e5, 9e5, 9e5, 9e5) };
function material() { // prado, helecho, roca en lo empinado y barro en la orilla, sin texturas
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  m.onBeforeCompile = (s) => {
    s.uniforms.fino = FINO; s.uniforms.hueco = HUECO; s.uniforms.hueco2 = HUECO2; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vM; varying float vLlano;').replace('#include <project_vertex>', '#include <project_vertex>\nvM = (modelMatrix * vec4(transformed, 1.)).xyz; vLlano = normal.y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vM; varying float vLlano; uniform float fino; uniform vec4 hueco, hueco2; float bulto; ${RUIDO}`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      if (fino > .5) { vec3 sx = dFdx(vViewPosition), sy = dFdy(vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float de = dot(sx, r1); vec3 g = sign(de) * (dFdx(bulto) * r1 + dFdy(bulto) * r2); normal = normalize(abs(de) * normal + g * .9); }`).replace('#include <color_fragment>', `#include <color_fragment>
      if (vM.x > hueco.x && vM.x < hueco.z && -vM.z > hueco.y && -vM.z < hueco.w || vM.x > hueco2.x && vM.x < hueco2.z && -vM.z > hueco2.y && -vM.z < hueco2.w) discard; // el dique seco, que está cavado
      float lejos = distance(vM, cameraPosition), c1 = 1. - smoothstep(120., 900., lejos), c2 = 1. - smoothstep(30., 260., lejos), a = ru2(vM.xz * .011), b = ru2(vM.xz * .05 + 7.), c = ru2(vM.xz * .42), d = ru2(mat2(.8, .6, -.6, .8) * vM.xz * 2.3), e = ru2(mat2(.34, .94, -.94, .34) * vM.xz * 7.1), rojo = smoothstep(1.25, 1.9, diffuseColor.r / max(diffuseColor.g, .001));
      vec2 pc = vM.xz / 62. + vec2(a, b) * .55, ic = floor(pc), fc = fract(pc); float d1 = 9., d2 = 9., tono = 0.; for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(float(i), float(j)), o = vec2(az2(ic + g), az2(ic + g + 31.7)), r = g + o - fc; float q = max(abs(r.x), abs(r.y)) * .6 + length(r) * .4; if (q < d1) { d2 = d1; d1 = q; tono = az2(ic + g + 9.3); } else if (q < d2) d2 = q; }
      float vega = (1. - smoothstep(70., 130., vM.y)) * smoothstep(3., 7., vM.y) * smoothstep(.93, .98, vLlano), linde = (1. - smoothstep(.02, .075, d2 - d1 - (c - .5) * .04)) * vega; vec3 verde = diffuseColor.rgb * mix(vec3(.74, .86, .74), vec3(1.2, 1.06, .9), a * .6 + b * .4);
      verde = mix(verde, verde * (tono < .22 ? vec3(1.45, 1.12, .72) : tono < .4 ? vec3(.74, .84, .74) : tono > .88 ? vec3(1.5, 1.02, .85) : vec3(1.02)), vega * .75 * (1. - rojo)); verde = mix(verde, vec3(.035, .055, .022), linde * .55 * (1. - rojo)); verde = mix(verde, vec3(.205, .17, .075) * (.8 + c * .5), smoothstep(.56, .78, b * .6 + a * .4) * .42 * (1. - rojo));
      verde *= 1. + c1 * (c - .5) * .42 + c2 * (d - .5) * .5; float roca = smoothstep(.86, .70, vLlano + (c - .5) * .12); vec3 piedra = mix(vec3(.23, .215, .175), vec3(.27, .115, .06), rojo) * (.7 + c * .5 + c2 * (d - .5) * .4) * (.88 + .2 * step(.5, fract(vM.y * .42 + c * .6)));
      diffuseColor.rgb = mix(verde, piedra, roca * .75); float orilla = 1. - smoothstep(.9, 2.1, vM.y + (b - .5) * .9 + (c - .5) * .7); diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.19, .165, .115), vec3(.10, .095, .07), smoothstep(.9, .1, vM.y)) * (.8 + c * .4), orilla);
      { // tierra de verdad: calvas con piedra suelta, terrones y pisadas; la mina, a vetas
        float calva = smoothstep(.60, .74, ru2(vM.xz * .023 + 11.) * .55 + b * .25 + c * .2) * (1. - rojo) * (1. - roca) * smoothstep(3., 6., vM.y), piedras = smoothstep(.70, .80, e) * c2, terron = (d - .5) * .5 + (e - .5) * .45 * c2;
        vec3 suelo = mix(vec3(.225, .165, .10), vec3(.30, .25, .17), a) * (.86 + terron); suelo = mix(suelo, vec3(.33, .31, .27) * (.7 + .5 * d), piedras * .7); diffuseColor.rgb = mix(diffuseColor.rgb, suelo, calva * (.35 + .4 * c));
        vec3 veta = mix(vec3(.20, .075, .035), vec3(.34, .17, .075), smoothstep(.3, .7, ru2(vec2(vM.x * .03 + vM.z * .02, vM.y * .9 + c * 1.4)))); veta = mix(veta, vec3(.13, .07, .055), smoothstep(.62, .75, ru2(vM.xz * .16 + 3.)) * .6); veta *= .8 + terron * 1.2; veta = mix(veta, vec3(.36, .24, .17) * (.7 + .5 * d), piedras * .55); diffuseColor.rgb = mix(diffuseColor.rgb, veta * (.55 + .45 * smoothstep(.0, .12, diffuseColor.r)), rojo * .72);
        float mata = smoothstep(.45, .7, d * .6 + e * .4) * c1; diffuseColor.rgb *= 1. - mata * .22 * (1. - rojo) * (1. - calva) * min(1., fino); bulto = (c1 * c * .55 + c2 * (d * .20 + e * .10)) * (1. - orilla * .7) + roca * c1 * (.5 * c + c2 * .3 * d);
      }`);
  }; m.customProgramCacheKey = () => 'suelo-bilbao'; return m;
}
export class Suelo {
  /** El suelo va en teselas que comparten vértices: la tarjeta solo dibuja las que ve la cámara (o el sol, para las sombras). */
  teselas(g) {
    // el suelo va en baldosas y las de una misma fila son un solo dibujo: se pinta de la primera a la última que se ve
    const N = 64, W = this.nx - 1, H = this.ny - 1; this.trozos = []; this.filas = []; const F = new THREE.Frustum(), M = new THREE.Matrix4(); for (let y = 0; y < H; y += N) { const idx = [], fila = []; for (let x = 0; x < W; x += N) { const ini = idx.length; for (let j = y; j < Math.min(y + N, H); j++) for (let i = x; i < Math.min(x + N, W); i++) { const a = j * this.nx + i, b = a + 1, c = a + this.nx, d = c + 1; idx.push(a, b, c, b, d, c); } const q = { idx: idx.slice(ini), ini, fin: idx.length, esfera: new THREE.Sphere() }; fila.push(q); this.trozos.push(q); }
      const t = new THREE.BufferGeometry(); for (const k of Object.keys(g.attributes)) t.setAttribute(k, g.attributes[k]); t.setIndex(idx); t.boundingSphere = new THREE.Sphere(); const m = new THREE.Mesh(t, this.mat); m.receiveShadow = m.castShadow = true; m.matrixAutoUpdate = false; const recorta = (c) => { F.setFromProjectionMatrix(M.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse), c.coordinateSystem, c.reversedDepth); const v = fila.filter((q) => F.intersectsSphere(q.esfera)); if (v.length) t.setDrawRange(v[0].ini, v.at(-1).fin - v[0].ini); else t.setDrawRange(0, 3); }; m.onBeforeRender = (r, e, c) => recorta(c); m.onBeforeShadow = (r, o, c, luz) => recorta(luz); this.grupo.add(m); this.filas.push({ m, fila }); } this.esferas();
  }
  /** Lo que ocupa cada tesela. Se repite cuando una mina se come el monte. */
  esferas() { const p = this.g.attributes.position.array, c = new THREE.Box3(), v = new THREE.Vector3(); for (const { idx, esfera } of this.trozos) { c.makeEmpty(); for (const i of idx) c.expandByPoint(v.set(p[i * 3], p[i * 3 + 1], p[i * 3 + 2])); c.getBoundingSphere(esfera); } for (const { m, fila } of this.filas) { m.geometry.boundingSphere.copy(fila[0].esfera); for (const q of fila) m.geometry.boundingSphere.union(q.esfera); } }
  constructor(L) {
    this.L = L; const T = this.T = L.T; this.grupo = new THREE.Group(); this.minas = new Map(); const B = 24; this.nx = T.nx + 2; this.ny = T.ny + 2; void B; // un reborde lejano para que el mundo no acabe a cuchillo
    const n = this.nx * this.ny, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), idx = []; this.hv = T.h.slice(); const K = new THREE.Color();
    for (let j = 0; j < this.ny; j++) for (let i = 0; i < this.nx; i++) { const a = lim(i - 1, 0, T.nx - 1), b = lim(j - 1, 0, T.ny - 1), k = j * this.nx + i, h = T.h[b * T.nx + a], f = (i === 0 || i === this.nx - 1 || j === 0 || j === this.ny - 1); pos.set([T.x0 + a * T.p + (i === 0 ? -5000 : i === this.nx - 1 ? 5000 : 0), f && (h > 0 || T.y0 + b * T.p < 900) ? Math.max(h, 0) * .6 + 90 + 45 * Math.sin(a * .13 + b * .17) : h, -(T.y0 + b * T.p + (j === 0 ? -5000 : j === this.ny - 1 ? 5000 : 0))], k * 3); const q = suave(20, 150, h); K.set('#5b7138').lerp(new THREE.Color('#6a6c40'), q).multiplyScalar(this.sombra(a, b)); col.set([K.r, K.g, K.b], k * 3); }
    for (let j = 0; j + 1 < this.ny; j++) for (let i = 0; i + 1 < this.nx; i++) { const a = j * this.nx + i, b = a + 1, c = a + this.nx, d = c + 1; idx.push(a, b, c, b, d, c); }
    const g = this.g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); this.mat = material(); this.hueco = HUECO.value; this.teselas(g);
    this.ondas = ondas(); this.sucio = { value: 0 }; const x0 = -8000, x1 = T.x1, y0 = T.y0, y1 = 8000, a = new THREE.PlaneGeometry(x1 - x0, y1 - y0); a.rotateX(-Math.PI / 2); a.translate((x0 + x1) / 2, 0, -(y0 + y1) / 2); { const u = a.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * (x1 - x0) / 34, u.getY(i) * (y1 - y0) / 34); }
    const w = this.agua = new THREE.MeshStandardMaterial({ color: '#41605f', normalMap: this.ondas, normalScale: new THREE.Vector2(.2, .2), roughness: .2, metalness: 0 });
    w.onBeforeCompile = (s) => { Object.assign(s.uniforms, { cAlto: cielo.alto, cBajo: cielo.bajo, noche, reloj, sucio: this.sucio }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vM;').replace('#include <project_vertex>', '#include <project_vertex>\nvM = (modelMatrix * vec4(transformed, 1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vM; uniform vec3 cAlto, cBajo; uniform float noche, reloj, sucio; ${RUIDO}`).replace('#include <color_fragment>', '#include <color_fragment>\nfloat mar = smoothstep(500., 1500., -vM.z) , m1 = ru2(vM.xz * .008 + reloj * .01), m2 = ru2(vM.xz * .05 - reloj * .03); diffuseColor.rgb = mix(mix(vec3(.105, .125, .085), vec3(.17, .10, .055), sucio * (.5 + m1 * .7)), vec3(.03, .105, .125), mar * .9) * (.82 + m1 * .26 + m2 * .14);')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ vec3 V = normalize(cameraPosition - vM); float roce = pow(1. - max(V.y, 0.), 3.); vec3 N = normalize(vec3(ru2(vM.xz * .35 + reloj * .3) - .5, 5., ru2(vM.xz * .31 - reloj * .26) - .5)); vec3 R = reflect(-V, N); totalEmissiveRadiance += mix(cBajo, cAlto, pow(max(R.y, 0.), .5)) * (.09 + .52 * roce) * (1. - noche * .3) * (1. - .55 * sucio * (1. - smoothstep(500., 1500., -vM.z))); }'); };
    this.mar = new THREE.Mesh(a, w); this.mar.position.y = 0; this.mar.receiveShadow = true; this.mar.frustumCulled = false; this.grupo.add(this.mar);
    this.verde = new Verde(T); this.grupo.add(this.verde.grupo);
  }
  /** Tierra pisada, con carbonilla, donde se trabaja. l: círculos [x, y, r]; lo de alrededor se va haciendo prado. */
  pisar(l) { const c = this.g.attributes.color, T = this.T, B = this.prado ??= c.array.slice(), K = new THREE.Color('#575044'), F = 25, m = new Map(); c.array.set(B); for (const [x, y, r] of l) for (let j = Math.ceil((y - r - F - T.y0) / T.p); T.y0 + j * T.p <= y + r + F; j++) for (let i = Math.ceil((x - r - F - T.x0) / T.p); T.x0 + i * T.p <= x + r + F; i++) { if (i < 0 || j < 0 || i >= T.nx || j >= T.ny) continue; const k = (j + 1) * this.nx + i + 1, q = 1 - suave(r + 4, r + F, Math.hypot(T.x0 + i * T.p - x, T.y0 + j * T.p - y)); if (q > (m.get(k) ?? 0)) m.set(k, q); } for (const [k, q] of m) ['r', 'g', 'b'].forEach((v, i) => { c.array[k * 3 + i] += (K[v] - c.array[k * 3 + i]) * q; }); c.needsUpdate = true; }
  /** Sombra pintada: ladera a contraluz más oscura y vaguadas hondas, para que el monte se lea con cielo gris. */
  sombra(i, j) { const T = this.T, h = (a, b) => T.h[lim(b, 0, T.ny - 1) * T.nx + lim(a, 0, T.nx - 1)], dx = (h(i + 2, j) - h(i - 2, j)) / (4 * T.p), dy = (h(i, j + 2) - h(i, j - 2)) / (4 * T.p), m = (h(i + 7, j) + h(i - 7, j) + h(i, j + 7) + h(i, j - 7) + h(i + 5, j + 5) + h(i - 5, j - 5) + h(i + 5, j - 5) + h(i - 5, j + 5)) / 8; return lim(1 + (dx * .75 - dy * .75) * 1.7 + (h(i, j) - m) * .028, .5, 1.5); }
  /** Hasta dónde se ha cavado en un punto, contando todas las minas: manda la que más se mete. */
  corte(x, y) { const T = this.T, h = T.altura(x, y), r = (azar(x * 3.5 + y * 6.7) - .5) * 1.4; let m = 99, suelo = h, f = 0, borde = 0; for (const { M, n, R, H0 } of this.minas.values()) { const d = hondo(M, x, y) + r, k = d - R; if (k < m) m = k; if (k > 2) continue; const t = lim(-k / 10.5, 0, 2 + n), e = Math.floor(t), s = h + (H0 - h) * Math.min(1, t / 3) - (e + suave(0, .3, t - e)) * 4.4; if (s < suelo) { suelo = s; f = e; borde = t - e < .3 && e < 2 + n; } } return { h, m, suelo, f, borde }; }
  /** Rebaja el terreno donde hay mina y encima pone el tajo en escalones, rojo. Las vecinas que se tocan se rehacen con ella. */
  mina(M, n) {
    const v = this.minas.get(M.id); if (v?.n === n || (!v && !n)) return; const T = this.T; if (v) { this.grupo.remove(v.m); v.m.geometry.dispose(); this.minas.delete(M.id); }
    if (n) this.minas.set(M.id, { n, M, R: R_MINA(n), H0: T.altura(M.x, M.y) }); for (const q of this.minas.values()) if (q.M === M || Math.hypot(q.M.x - M.x, q.M.y - M.y) < q.R + R_MINA(Math.max(n, v?.n ?? 0)) + 46) this.tallar(q);
    const p = this.g.attributes.position; this.hv.set(T.h); for (const { M: q, R } of this.minas.values()) for (let y = q.y - R - 20; y <= q.y + R + 20; y += T.p) for (let x = q.x - R - 20; x <= q.x + R + 20; x += T.p) { const i = Math.round((x - T.x0) / T.p), j = Math.round((y - T.y0) / T.p); if (i < 0 || j < 0 || i >= T.nx || j >= T.ny || hondo(q, T.x0 + i * T.p, T.y0 + j * T.p) > R) continue; this.hv[j * T.nx + i] = Math.min(T.h[j * T.nx + i], T.altura(q.x, q.y)) - 34; }
    for (let j = 0; j < T.ny; j++) for (let i = 0; i < T.nx; i++) p.setY((j + 1) * this.nx + i + 1, this.hv[j * T.nx + i]); p.needsUpdate = true; this.g.computeVertexNormals(); this.g.attributes.normal.needsUpdate = true; this.esferas();
  }
  tallar(q) {
    const { M, R } = q, T = this.T, paso = 2, N = Math.ceil((R + 30) / paso) * 2, pos = [], col = [], idx = [], K = new THREE.Color(), tonos = ['#7b4a36', '#6a3f30', '#86563c', '#5f3a2f'], X = (i) => Math.round(M.x / 2) * 2 + (i - N / 2) * paso, Y = (j) => Math.round(M.y / 2) * 2 + (j - N / 2) * paso; if (q.m) { this.grupo.remove(q.m); q.m.geometry.dispose(); }
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const x = X(i), y = Y(j), { h, m, suelo, f, borde } = this.corte(x, y); pos.push(x, m < 2 ? Math.min(h + .1, suelo) : h + (m < 16 ? .14 : -.4), -y); K.set('#5b7138').multiplyScalar(this.sombra(Math.round((x - T.x0) / T.p), Math.round((y - T.y0) / T.p))).lerp(new THREE.Color(tonos[(f + Math.floor(azar(Math.floor(x / 10) * 3 + Math.floor(y / 10) * 11) * 2)) % 4]), m < 2 ? 1 : 1 - suave(2, 9, m)); if (m < 2 && borde) K.multiplyScalar(.62); col.push(K.r, K.g, K.b); }
    const otras = [...this.minas.values()].filter((o) => o !== q); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + 1, c = a + N + 1, d = c + 1, x = X(i) + 1, y = Y(j) + 1, m = hondo(M, x, y) - R; if (m > 16 || otras.some((o) => { const k = hondo(o.M, x, y) - o.R; return k < m - 1.5 || (Math.abs(k - m) <= 1.5 && o.M.id < M.id && k < 16 && k < m); })) continue; idx.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); q.m = new THREE.Mesh(g, this.mat); q.m.receiveShadow = q.m.castShadow = true; this.grupo.add(q.m);
  }
  /** Bosques, setos e hierba: todo en verde.js. */
  plantar(ocupa, sueltos, cuanto = 1, fino = 0, cerca = []) { FINO.value = fino; this.verde.plantar(ocupa, sueltos, cuanto, fino, cerca); }
  get cuantos() { return this.verde.cuantos; }
  cerca(c, mira) { this.verde.mira = mira; this.verde.cerca(c); }
  mover(dt) { this.ondas.offset.x += dt * .012; this.ondas.offset.y += dt * .006; }
}
void conDetalle;
