// Suelo, río, canales, parques, los caminos de tierra por donde irán las calles y el campo de alrededor, que se va llenando de casas.
import * as THREE from 'three';
import { cielo, conDetalle, noche, reloj } from '../../vista/detalle.js';
import { Piezas } from '../../vista/geometria.js';
import { TIPOS } from '../../simulacion/red.js';
import { formas, materiales } from './arboles.js';
import { conNieve, nieve } from './texturas.js';
import { alBorde, trazado } from './trazado.js';
import { sitio } from '../simulacion/monumentos.js';
import { INICIO } from '../simulacion/partida.js';

const pares = (a) => { const r = []; for (let i = 0; i < a.length; i += 2) r.push([a[i], a[i + 1]]); return r; };
const azar = (n) => { const s = Math.sin(n * 91.7 + 2.1) * 43758.5453; return s - Math.floor(s); };
const HONDO = 3.4, CELDA = 480;
/** En las calles, un solo árbol por barrio (tilo o plátano: menos tandas de dibujo); en los patios, además abedules; en los parques, mezcla. El quinto valor del árbol es su número y el sexto dice si es de parque. */
const especieDe = (a) => { if (typeof a[5] === 'string') return a[5]; const n = azar(a[4] * 3.3 + a[0]); return !a[5] ? (azar(Math.floor(a[0] / CELDA) * 7 + Math.floor(a[1] / CELDA)) < 0.7 ? 'tilo' : 'platano') : n < 0.4 ? 'platano' : n < 0.68 ? 'tilo' : n < 0.86 ? 'abedul' : 'pino'; };
export const dentro = (P, x, y) => { let d = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [c, e] = P[j]; if (b > y !== e > y && x < ((c - a) * (y - b)) / (e - b) + a) d = !d; } return d; };

/** Los caminos de un parque: curvas que se cruzan cerca del centro. Los pinta el suelo y los respetan los árboles. */
const sendas = (cx, cy) => Array.from({ length: 7 }, (_, i) => { const a = i * 0.9; return [[cx - Math.cos(a) * 900, cy - Math.sin(a) * 700], [cx + azar(i) * 160, cy + azar(i * 3) * 160], [cx + Math.cos(a) * 900, cy + Math.sin(a) * 700]]; });
const enSenda = (S, x, y, m) => S.some((l) => { for (let i = 1; i < l.length; i++) { const [a, b] = l[i - 1], [c, d] = l[i], u = c - a, v = d - b, t = Math.max(0, Math.min(1, ((x - a) * u + (y - b) * v) / (u * u + v * v))); if (Math.hypot(x - a - u * t, y - b - v * t) < m) return true; } return false; });
/** Agua oscura del Spree: rizada de cerca, con el cielo dentro y placas de hielo en invierno. */
function matAgua() {
  const m = new THREE.MeshLambertMaterial({ color: '#28332c' });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { reloj, noche, nieve, cAlto: cielo.alto, cBajo: cielo.bajo, cLuz: cielo.luz, cDe: cielo.de }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vM;').replace('#include <project_vertex>', '#include <project_vertex>\nvM = (modelMatrix * vec4(transformed, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vM; uniform float reloj, noche, nieve; uniform vec3 cAlto, cBajo, cLuz, cDe;
      float az(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float ru(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(az(i), az(i + vec2(1., 0.)), f.x), mix(az(i + vec2(0., 1.)), az(i + 1.), f.x), f.y); }
      float ola(vec2 p) { return ru(p * .32 + vec2(reloj * .22, reloj * .09)) * .6 + ru(p * .9 - vec2(reloj * .3, reloj * -.2)) * .28 + ru(p * 2.6 + reloj * .5) * .12; }`)
      .replace('#include <emissivemap_fragment>', `float lejos = distance(vM, cameraPosition), fuerza = .2 * (1. - smoothstep(60., 900., lejos)) + .03; vec2 p = vM.xz; float o = ola(p); vec3 N = normalize(vec3((o - ola(p + vec2(.35, 0.))) * fuerza, .35, (o - ola(p + vec2(0., .35))) * fuerza)), V = normalize(cameraPosition - vM), R = reflect(-V, N); R.y = abs(R.y);
        float roce = .05 + .95 * pow(1. - max(dot(N, V), 0.), 4.), placa = ru(p * .11 + 3.) * .6 + ru(p * .7) * .4, hielo = smoothstep(.44, .40, abs(placa - .5) + .95 - nieve * 1.15); vec3 cl = mix(cBajo, cAlto, pow(R.y, .45)); diffuseColor.rgb *= .75 + .5 * ru(p * .05 + reloj * .01);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.56, .62, .68) * (.85 + .25 * ru(p * 1.3)), hielo * .8); totalEmissiveRadiance += (mix(vec3(dot(cl, vec3(.3, .55, .15))) * vec3(.92, 1., .98), cl, .45) * min(roce, .7) * .8 + cLuz * pow(max(dot(R, normalize(cDe)), 0.), 240.) * 3. * (1. - noche * .6)) * (1. - hielo * .8);`);
  };
  m.customProgramCacheKey = () => 'spree'; return m;
}
/** Muelle de sillería: hiladas de piedra, verdín donde llega el agua y losa de remate. La uv va en metros. */
function matMuelle() {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    s.uniforms.nieve = nieve; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vP; varying float vA;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = uv; vA = normal.y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vP; varying float vA; uniform float nieve;
      float az(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float ru(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(az(i), az(i + vec2(1., 0.)), f.x), mix(az(i + vec2(0., 1.)), az(i + 1.), f.x), f.y); }`).replace('#include <color_fragment>', `#include <color_fragment>
      if (vA < .5) { float fila = floor(vP.y / .55), x = vP.x / 1.5 + mod(fila, 2.) * .5; vec2 d = vec2(fract(x), fract(vP.y / .55)), w = fwidth(vec2(x, vP.y / .55)); float junta = 1. - smoothstep(.0, .03 + w.x, min(d.x, 1. - d.x)) * smoothstep(.0, .08 + w.y, min(d.y, 1. - d.y)); diffuseColor.rgb *= (.82 + .3 * az(vec2(floor(x), fila))) * (1. - .42 * junta * (1. - smoothstep(.3, 1., max(w.x, w.y))));
        diffuseColor.rgb *= .85 + .3 * ru(vP * .4); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.055, .075, .045), smoothstep(-2.1, -3.1, vP.y + ru(vec2(vP.x * .8, 1.)) * .7) * .85); }
      else { diffuseColor.rgb *= .9 + .2 * ru(vP * 1.7); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.70, .745, .81), clamp(nieve * 1.6, 0., .9)); }`);
  };
  m.customProgramCacheKey = () => 'muelle'; return m;
}

export class Terreno {
  constructor(mapa, ancho = 3072) {
    this.mapa = mapa; this.grupo = new THREE.Group(); const [x0, y0, x1, y1] = mapa.limite; this.lienzo = document.createElement('canvas'); this.lienzo.width = ancho; this.lienzo.height = Math.round((ancho * (y1 - y0)) / (x1 - x0));
    this.tex = new THREE.CanvasTexture(this.lienzo); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 4;
    const g = new THREE.PlaneGeometry(x1 - x0, y1 - y0); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, -(y0 + y1) / 2);
    this.suelo = new THREE.Mesh(g, conNieve(conDetalle(new THREE.MeshLambertMaterial({ map: this.tex, alphaTest: 0.5 }), 'campo'), false, 'suelo')); this.suelo.receiveShadow = true; this.grupo.add(this.suelo);
    this.agua = matAgua();
    const a = new Piezas(); a.cuadro([x0, y0, -HONDO], [x1, y0, -HONDO], [x1, y1, -HONDO], [x0, y1, -HONDO], [0, 0, 1], [[0, 0], [(x1 - x0) / 27, 0], [(x1 - x0) / 27, (y1 - y0) / 27], [0, (y1 - y0) / 27]]); this.grupo.add(a.malla(this.agua));
    this.muelle = matMuelle(); this.riel = new THREE.MeshLambertMaterial({ vertexColors: true });
    this.afueras(); this.parques = mapa.parques.map(([nombre, a]) => ({ nombre, a: a.flat().map(pares).sort((p, q) => q.length - p.length) })); this.formas = formas(); Object.assign(this, materiales());
    this.mallas = []; this.fase = '';
  }
  /** Muelles del río y los canales. Donde pasa una calle no hay pretil. */
  orillas(red) {
    if (this.muros) { this.grupo.remove(this.muros); this.muros.geometry.dispose(); } const s = new Piezas(), PRETIL = 0.75, [X0, Y0, X1, Y1] = this.mapa.limite, borde = (x, y) => x < X0 + 1 || x > X1 - 1 || y < Y0 + 1 || y > Y1 - 1;
    for (const q of this.mapa.agua) for (const plano of q) { const l = pares(plano); l.forEach((a, i) => { const b = l[(i + 1) % l.length], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); if (L < 0.05) return; const ux = dx / L, uy = dy / L, P = (d, n = 0) => [a[0] + ux * d - uy * n, a[1] + uy * d + ux * n], N = Math.max(1, Math.round(L / 2)), pasa = (d) => { const [x, y] = P(d); return borde(x, y) || !!red.tramoEn(x, y, 2.8); }; if (borde(...P(L / 2))) return;
      for (let j = 0; j < N;) { const baja = pasa(((j + 0.5) * L) / N); let k = j + 1; while (k < N && pasa(((k + 0.5) * L) / N) === baja) k++; const d0 = (j * L) / N, d1 = (k * L) / N, h = baja ? 0 : PRETIL; j = k;
        s.tinte('#a39a8a').cuadro([...P(d0), -HONDO - 0.2], [...P(d1), -HONDO - 0.2], [...P(d1), h], [...P(d0), h], [uy, -ux, 0], [[d0, -HONDO - 0.2], [d1, -HONDO - 0.2], [d1, h], [d0, h]]); if (baja) continue; s.tinte('#b9b1a2'); const g = 0.4, z = PRETIL + 0.2, O = 0.25;
        s.cuadro([...P(d0 - O, -g), z], [...P(d1 + O, -g), z], [...P(d1 + O, g), z], [...P(d0 - O, g), z], [0, 0, 1], [[d0, 0], [d1, 0], [d1, 1], [d0, 1]]); for (const n of [-g, g]) s.cuadro([...P(d0 - O, n), PRETIL - 0.02], [...P(d1 + O, n), PRETIL - 0.02], [...P(d1 + O, n), z], [...P(d0 - O, n), z], [-uy * Math.sign(n), ux * Math.sign(n), 0], [[d0, 0.1], [d1, 0.1], [d1, 0.3], [d0, 0.3]]); } }); }
    this.muros = s.malla(this.muelle); this.muros.castShadow = this.muros.receiveShadow = true; this.grupo.add(this.muros);
  }
  /** Vías del tranvía en las avenidas de la mitad que tiene cocheras, justo debajo de donde pasan los coches. */
  rieles(red, tiene) {
    if (this.vias) { this.grupo.remove(this.vias); this.vias.geometry.dispose(); this.vias = null; } const s = new Piezas().tinte('#77797a'); for (const t of red.tramos.values()) { if (t.tipo < 2 || t.tipo > 3 || t.alto || !tiene[t.l]) continue; const A = red.nodos.get(t.a), B = red.nodos.get(t.b), ux = (B.x - A.x) / t.largo, uy = (B.y - A.y) / t.largo, o = Math.min(3, TIPOS[t.tipo].medio * 0.35) + (t.tipo === 3 ? 2.6 : 0), P = (d, l) => [A.x + ux * d - uy * l, A.y + uy * d + ux * l, 0.315]; for (const c of [-o - 0.72, -o + 0.72, o - 0.72, o + 0.72]) s.cuadro(P(0, c - 0.07), P(t.largo, c - 0.07), P(t.largo, c + 0.07), P(0, c + 0.07), [0, 0, 1]); }
    if (!s.pos.length) return; this.vias = s.malla(this.riel); this.vias.receiveShadow = true; this.grupo.add(this.vias);
  }
  /** Campos, sotos y caminos para que Berlín no se acabe en un borde. Las casas de fuera llegan según crece la ciudad. */
  afueras() {
    const [x0, y0, x1, y1] = this.mapa.limite, F = 7000, s = new Piezas(); s.tinte('#737351'); for (const q of [[x0 - F, y0 - F, x0, y1 + F], [x1, y0 - F, x1 + F, y1 + F], [x0, y1, x1, y1 + F], [x0, y0 - F, x1, y0]]) s.tapa([[[q[0], q[1]], [q[2], q[1]], [q[2], q[3]], [q[0], q[3]]]], -0.1);
    const G = 0.21, C = Math.cos(G), Se = Math.sin(G), CO = ['#7f7b50', '#6b7446', '#8a8157', '#757a4a', '#938863', '#626d42', '#857a56']; // bancales alineados con las calles, más grandes cuanto más lejos
    for (let u = -24; u <= 24; u++) for (let w = -22; w <= 22; w++) { const k = u * 57 + w * 13, a = u * 190 + 215, c = w * 150 - 45, A = 82 + azar(k) * 9, B = 62 + azar(k * 3) * 9, x = a * C - c * Se, y = a * Se + c * C, f = Math.max(x0 - x, x - x1, y0 - y, y - y1); if (f < 92 || azar(k * 5) < 0.12) continue; s.tinte(CO[Math.floor(azar(k * 7) * 7)]); const P = (p, q) => [x + p * C - q * Se, y + p * Se + q * C, -0.04]; s.cuadro(P(-A, -B), P(A, -B), P(A, B), P(-A, B), [0, 0, 1]); }
    const m = s.malla(conNieve(conDetalle(new THREE.MeshLambertMaterial({ vertexColors: true }), 'campo'), false, 'lejos')); m.receiveShadow = true; this.grupo.add(m);
    const N = 5200, casa = new Piezas(), g = this.formaLejos(casa), mat = conNieve(conDetalle(new THREE.MeshLambertMaterial({ vertexColors: true }), 'fino'), false, 'casas'), antes = mat.onBeforeCompile;
    mat.onBeforeCompile = (s, r) => { antes.call(mat, s, r); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vMetro;').replace('#include <project_vertex>', '#include <project_vertex>\nvMetro = vec2((abs(normal.x) > .5 ? position.z * length(instanceMatrix[2].xyz) : position.x * length(instanceMatrix[0].xyz)) + 60., position.y * length(instanceMatrix[1].xyz));');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vMetro;').replace('#include <alphatest_fragment>', `#include <alphatest_fragment>
      if (abs(vNormalM.y) < .3) { vec2 v = vec2(vMetro.x / 3.1, vMetro.y / 3.5), h = fract(v), w = fwidth(v); float hay = smoothstep(.3 - w.x, .3 + w.x, h.x) * (1. - smoothstep(.7 - w.x, .7 + w.x, h.x)) * smoothstep(.28 - w.y, .28 + w.y, h.y) * (1. - smoothstep(.82 - w.y, .82 + w.y, h.y));
        diffuseColor.rgb *= mix(1., .3 + .25 * azar2(floor(v)), hay * (1. - smoothstep(.5, 1.4, max(w.x, w.y)))) * 1. * (.8 + .2 * smoothstep(0., 5., vMetro.y)); }`); };
    const casas = this.lejos = new THREE.InstancedMesh(g, mat, N), M = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color(), Y = new THREE.Vector3(0, 1, 0); let i = 0;
    // manzanas alineadas con calles entre medias, más claras cuanto más lejos
    const celdas = []; for (let u = -52; u <= 52; u++) for (let w = -48; w <= 48; w++) { const cu = u * 66 + 215, cw = w * 58 - 45, G = 0.21, x = cu * Math.cos(G) - cw * Math.sin(G), y = cu * Math.sin(G) + cw * Math.cos(G), f = Math.max(x0 - x, x - x1, y0 - y, y - y1), k = u * 131 + w * 17; if (f < 34 || f > 1300 || azar(k * 7) < (f / 1300) ** 1.6 || azar(Math.floor(u / 5) * 13 + Math.floor(w / 5) * 7) < 0.13) continue; celdas.push([f, x, y, k, G]); }
    for (const [, x, y, k, G] of celdas.sort((a, b) => a[0] + azar(a[3] * 1.7) * 520 - b[0] - azar(b[3] * 1.7) * 520)) for (const d of [-1, 1]) { if (i >= N || azar(k * 3 + d) < 0.14) continue; q.setFromAxisAngle(Y, G); const o = d * 15; M.compose(new THREE.Vector3(x - o * Math.sin(G), 0, -(y + o * Math.cos(G))), q, new THREE.Vector3(38 + azar(k * 5 + d) * 14, 12 + azar(k * 11 + d) * 7, 11.5 + azar(k * 13) * 2)); casas.setMatrixAt(i, M); casas.setColorAt(i, c.set(['#a39684', '#94877a', '#8a7a6c', '#9d8b76', '#7c6a60'][(k + d + 9999) % 5])); i++; }
    this.casasFuera = i; casas.count = 0; casas.frustumCulled = false; this.grupo.add(casas);
  }
  /** Cuántas casas hay fuera del plano: tantas como pida la gente que ya vive dentro. */
  crecer(gente) { this.lejos.count = Math.round(this.casasFuera * Math.min(1, Math.max(0, gente - 5000) / 1900000) ** 0.8); this.lejos.visible = this.lejos.count > 0; }
  /** Casa lejana de un metro por lado: paredes y tejado a dos aguas. */
  formaLejos(s) {
    const p = -0.5, q = 0.5, h = 0.8; s.tinte('#ffffff').cuadro([p, p, 0], [q, p, 0], [q, p, h], [p, p, h], [0, -1, 0]); s.cuadro([q, q, 0], [p, q, 0], [p, q, h], [q, q, h], [0, 1, 0]);
    for (const [x, n] of [[p, -1], [q, 1]]) s.cuadro([x, -n * p * -1, 0], [x, n * p * -1, 0], [x, n * p * -1, h], [x, -n * p * -1, h], [n, 0, 0]);
    s.tinte('#8f6a5c').cuadro([p, p, h], [q, p, h], [q - 0.02, 0, 1], [p + 0.02, 0, 1], [0, -0.35, 0.94]); s.cuadro([q, q, h], [p, q, h], [p + 0.02, 0, 1], [q - 0.02, 0, 1], [0, 0.35, 0.94]);
    s.tinte('#a99b8c'); s.cuadro([p, p, h], [p, q, h], [p + 0.02, 0, 1], [p + 0.02, 0, 1], [-1, 0, 0]); s.cuadro([q, q, h], [q, p, h], [q - 0.02, 0, 1], [q - 0.02, 0, 1], [1, 0, 0]); return s.malla(new THREE.MeshLambertMaterial()).geometry;
  }
  /** El suelo: hierba y tierra, los caminos por donde irán las calles y los parques, que empiezan pelados. */
  pintar(P) {
    const anyo = 1945 + (P.mes + 6) / 12, vuela = P.mon.tempelhof === 1, fase = anyo < 1949.2 ? 0 : anyo < 1956 ? 1 : 2, clave = `${fase}${vuela}`; if (this.fase === clave) return false; this.fase = clave;
    const { lienzo: c, mapa } = this, g = c.getContext('2d'), [x0, , , y1] = mapa.limite, k = c.width / (mapa.limite[2] - x0), X = (x) => (x - x0) * k, Y = (y) => (y1 - y) * k; const camino = (l) => { g.beginPath(); for (const a of l) { a.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.closePath(); } };
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = ['#75794f', '#737a50', '#6c774c'][fase]; g.fillRect(0, 0, c.width, c.height);
    for (let i = 0; i < 3600; i++) { const x = azar(i) * c.width, y = azar(i * 2.3) * c.height, r = (10 + azar(i * 5) * 46) * k; g.globalAlpha = 0.17; g.fillStyle = ['#667046', '#8f8562', '#707a4a', '#93845f', '#5f6a42', '#857d59'][i % 6]; g.beginPath(); g.ellipse(x, y, r, r * 0.6, azar(i) * 3, 0, 7); g.fill(); }
    // el plano, marcado en el suelo: rodadas de tierra por donde irá cada calle
    const Z = trazado(mapa); g.lineCap = 'round'; for (const [ancho, tono, alfa] of [[1.5, '#96875f', 0.32], [0.9, '#a3926b', 0.3]]) { g.strokeStyle = tono; g.globalAlpha = alfa; for (const t of Z.tramos.values()) { const A = Z.nodos.get(t.a), B = Z.nodos.get(t.b); g.lineWidth = TIPOS[t.tipo].medio * ancho * k; g.beginPath(); g.moveTo(X(A.x), Y(A.y)); g.lineTo(X(B.x), Y(B.y)); g.stroke(); } } g.lineCap = 'butt';
    // y lo que queda de las calles y casas de antes: adoquín a trechos y el suelo teñido de ladrillo donde hubo fachadas
    if (fase < 2) { const f = fase ? 0.45 : 1; for (const p of Z.parcelas.values()) { const a = azar(p.id * 2.3); if (a > 0.72) continue; g.globalAlpha = (0.22 + a * 0.42) * f; g.fillStyle = ['#8f7763', '#9a8a76', '#87705f', '#a08f7c'][p.id % 4]; g.save(); g.translate(X(p.x), Y(p.y)); g.rotate(-p.r); g.fillRect(-13 * k, (-2 - a * 8) * k, (18 + a * 10) * k, 15 * k); g.restore(); }
      for (const t of Z.tramos.values()) { if (!t.tipo && azar(t.id * 1.9) < 0.5) continue; const A = Z.nodos.get(t.a), B = Z.nodos.get(t.b), w = TIPOS[t.tipo].medio * k, d = [9, 17, 26, 12, 6, 21].map((n) => n * k); g.strokeStyle = '#8a867c'; g.globalAlpha = 0.6 * f; g.lineWidth = w * 1.5; g.setLineDash(d); g.lineDashOffset = azar(t.id) * 90 * k; g.beginPath(); g.moveTo(X(A.x), Y(A.y)); g.lineTo(X(B.x), Y(B.y)); g.stroke(); g.strokeStyle = '#a5a196'; g.globalAlpha = 0.35 * f; g.lineWidth = w * 0.9; g.lineDashOffset += 11 * k; g.stroke(); } g.setLineDash([]); }
    g.globalAlpha = 1;
    for (const q of this.parques) { const campo = q.nombre.startsWith('Tempelhofer'); camino(q.a); g.fillStyle = campo ? '#717a4c' : ['#6d7647', '#56663b', '#4b5a35'][fase]; g.fill('evenodd'); g.save(); g.clip('evenodd');
      if (!fase && !campo && q.nombre === 'Großer Tiergarten') for (let i = 0; i < 420; i++) { const [x, y] = q.a[0][(i * 7) % q.a[0].length], px = X(x + (azar(i) - 0.5) * 900), py = Y(y + (azar(i * 3) - 0.5) * 700); g.save(); g.translate(px, py); g.rotate(azar(Math.floor(i / 30)) * 1.5); g.fillStyle = ['#55643a', '#5e4f3a', '#666c42', '#524634'][i % 4]; g.fillRect(0, 0, 13 * k, 7 * k); g.restore(); }
      if (!campo) { g.strokeStyle = '#b6a784'; g.lineWidth = 3 * k; const xs = q.a[0].map((p) => p[0]), ys = q.a[0].map((p) => p[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2; for (const [a, b, d] of sendas(cx, cy)) { g.beginPath(); g.moveTo(X(a[0]), Y(a[1])); g.quadraticCurveTo(X(b[0]), Y(b[1]), X(d[0]), Y(d[1])); g.lineWidth = 4.6 * k; g.strokeStyle = 'rgba(122,112,80,.55)'; g.stroke(); g.lineWidth = 2.8 * k; g.strokeStyle = '#a99b7c'; g.stroke(); } }
      if (campo && vuela) { g.strokeStyle = '#a09c90'; g.lineWidth = 22 * k; const xs = q.a[0].map((p) => p[0]), ys = q.a[0].map((p) => p[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2 + 90, cy = (Math.min(...ys) + Math.max(...ys)) / 2 - 42; for (const d of [-34, 34]) { g.beginPath(); g.moveTo(X(cx - 340), Y(cy + d)); g.lineTo(X(cx + 340), Y(cy + d)); g.stroke(); } this.pista = [cx, cy]; }
      g.restore(); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out'; for (const q of mapa.agua) { camino(q.map(pares)); g.fill('evenodd'); } g.globalCompositeOperation = 'source-over'; this.tex.needsUpdate = true; return true;
  }
  /** La fuente de cada calle inicial: lo único que había el primer día. Está al borde de la acera, entre dos solares. */
  fuentes(red) {
    if (this.fuente) { this.grupo.remove(this.fuente); this.fuente.geometry.dispose(); } const s = new Piezas(); this.dondeFuente = [];
    for (const id of INICIO) { const t = red.tramos.get(id); if (!t) continue; const A = red.nodos.get(t.a), B = red.nodos.get(t.b), ux = (B.x - A.x) / t.largo, uy = (B.y - A.y) / t.largo, d = t.largo * 0.5, l = TIPOS[t.tipo].medio + 2.1, P = (a, b, h) => [A.x + ux * (d + a) - uy * (l + b), A.y + uy * (d + a) + ux * (l + b), h]; this.dondeFuente.push(P(0, 0, 0));
      s.tinte('#a39a88').barra(P(-0.8, 0, 0.35), P(0.8, 0, 0.35), 0.7, 0.45); s.tinte('#33513f').barra(P(0, 0, 0.1), P(0, 0, 2), 0.3); s.barra(P(0, 0, 2), P(0, 0, 2.3), 0.42); s.barra(P(0.1, 0, 1.8), P(1.1, 0, 1), 0.09); s.barra(P(0, 0, 1.2), P(-0.1, -0.5, 1.1), 0.12); for (let i = 0; i < 3; i++) s.tinte(['#8f989a', '#b9bdb6', '#5f7480'][i]).barra(P(-1.3 - i * 0.6, -0.1, 0.12), P(-1.3 - i * 0.6, -0.1, 0.5), 0.34); }
    this.fuente = s.malla(this.riel); this.fuente.castShadow = true; this.grupo.add(this.fuente);
  }
  /** Tilos de calles y parques, repartidos en celdas para dibujar solo los que se ven. */
  plantar(P, deCalle, sueltos, cuanto = 1) {
    const anyo = 1945 + (P.mes + 6) / 12, talla = (t) => Math.min(1, 0.3 + Math.max(0, anyo - 1949) * 0.07 * t), L = [], Z = trazado(this.mapa); let n = 0;
    for (const a of deCalle) { n++; if (azar(n * 1.7) > (anyo < 1949 ? 0.3 : 0.92) * cuanto) continue; L.push([a.x, a.y, a.h, (7.5 + azar(n) * 2) * (anyo < 1949 ? 0.95 : azar(n * 1.7) < 0.3 ? 1 : talla(1)), n]); } for (const [x, y, h, e, k] of sueltos) L.push([x, y, h, k ? e : e * Math.max(0.55, talla(1.2)), ++n, k ?? (n % 3 === 0 ? 'abedul' : 0)]);
    for (const q of this.parques) { if (q.nombre.startsWith('Tempelhofer')) continue; const xs = q.a[0].map((p) => p[0]), ys = q.a[0].map((p) => p[1]), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), d = Math.max(...ys), S = sendas((a + b) / 2, (c + d) / 2).map(([p, q, r]) => Array.from({ length: 33 }, (_, i) => { const t = i / 32, s = 1 - t; return [0, 1].map((j) => s * s * p[j] + 2 * s * t * q[j] + t * t * r[j]); })), N = Math.min(3600, ((b - a) * (d - c)) / 95) * cuanto; for (let i = 0; i < N; i++) { const x = a + azar(i * 1.3 + a) * (b - a), y = c + azar(i * 2.7 + c) * (d - c); if (anyo < 1949.2 && azar(i * 9.1) > 0.16) continue; const masa = Math.sin(x * 0.021 + 1) * Math.sin(y * 0.026) + 0.5 * Math.sin(x * 0.047 + y * 0.038); if (azar(i * 4.7) > 0.32 + masa * 0.62) continue; /* bosquetes espesos y praderas */ if (enSenda(S, x, y, 3)) continue; if (anyo > 1950 && i % 4 === 0) { if (dentro(q.a[0], x, y) && alBorde(Z, x, y) > 4) L.push([x, y, 0, 1.7 + azar(i * 5) * 1.6, i, 'mata']); continue; } if (!dentro(q.a[0], x, y) || alBorde(Z, x, y) < 4) continue; L.push([x, y, 0, (9 + azar(i * 5) * 5) * (azar(i * 9.1) < 0.09 ? 1 : talla(1)), i, 1]); } }
    // árboles sueltos y matas en el campo, donde el plano no pone nada; se van quitando según se construye alrededor
    { const [X0, Y0, X1, Y1] = this.mapa.limite, M = (this.campo ??= Array.from({ length: 5200 }, (_, i) => [X0 + azar(i * 1.9) * (X1 - X0), Y0 + azar(i * 3.1 + 5) * (Y1 - Y0), i]).filter(([x, y, i]) => { const b = alBorde(Z, x, y), e = Z.celda(x, y); return b > 3 && e >= 0 && !Z.base[e] && !this.parques.some((q) => dentro(q.a[0], x, y)) && (Z.porParcela.get(Z.lugar(x, y)) ?? []).every((p) => Math.hypot(p.x - x, p.y - y) > 17) && Math.sin(x * 0.011 + 2) * Math.sin(y * 0.013) + azar(i * 7) > 0.55; })); for (const [x, y, i] of M) if (azar(i * 5.3) < cuanto) L.push(i % 3 ? [x, y, 0, 1.4 + azar(i) * 2, i, 'mata'] : [x, y, 0, 6 + azar(i * 3) * 6, i, 1]); }
    // un árbol no comparte sitio con un monumento ni con una casa
    const H = [...Object.values(this.mapa.hitos), sitio(this.mapa, 'zoo')], libre = ([x, y], i) => { if (H.some((h) => Math.abs(x - h[0]) < h[2] / 2 + 2 && Math.abs(y - h[1]) < h[3] / 2 + 2)) return false; if (i >= deCalle.length && P.m.propias && alBorde(P.red, x, y) < 3) return false; if (i >= deCalle.length && !P.m.propias) return true; const p = P.red.parcelaEn(x, y); return !p || p.d === 3 || Math.max(Math.abs((x - p.x) * Math.cos(p.r) + (y - p.y) * Math.sin(p.r)), Math.abs(-(x - p.x) * Math.sin(p.r) + (y - p.y) * Math.cos(p.r))) > 13.5; };
    L.splice(0, L.length, ...L.filter(libre));
    for (const { m } of this.mallas) { this.grupo.remove(m); m.dispose(); } this.mallas = []; const C = new Map(); for (const a of L) { const k = `${Math.floor(a[0] / CELDA)},${Math.floor(a[1] / CELDA)}`; const e = especieDe(a), c = `${k},${e}`, l = C.get(c) ?? C.set(c, Object.assign([], { especie: e })).get(c); l.push(a); } const M = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);
    for (const l of C.values()) { const especie = l.especie, m = new THREE.InstancedMesh(this.formas[`${especie}-lejos`], this.hoja, l.length); m.customDepthMaterial = this.sombra; let sx = 0, sy = 0; l.forEach(([x, y, h, e, i], j) => { sx += x; sy += y; q.setFromAxisAngle(Y, i * 2.4); M.compose(new THREE.Vector3(x, h, -y), q, new THREE.Vector3(e, e * (0.92 + azar(i) * 0.2), e)); m.setMatrixAt(j, M); }); m.userData.sombra = this.formas[`${especie}-lejos`]; m.castShadow = true; m.computeBoundingSphere(); this.grupo.add(m); this.mallas.push({ m, especie, x: sx / l.length, z: -sy / l.length }); }
  }
  /** Cada árbol lleva hojas y ramas de verdad solo cerca de la cámara; los demás, su forma sencilla. Se reparte otra vez al moverse unos metros. */
  cerca(cam, ver = 1000) {
    const R = ver < 600 ? 150 : ver < 1500 ? 200 : ver < 2500 ? 235 : 330, u = this.ultimo; for (const q of this.mallas) if (q.especie !== 'mata') { const g = this.formas[`${q.especie}-${Math.hypot(cam.x - q.x, cam.y * 0.8, cam.z - q.z) > (ver < 600 ? 500 : ver < 1500 ? 640 : ver < 2500 ? 760 : 1200) ? 'mota' : 'lejos'}`]; if (q.m.geometry !== g) q.m.geometry = g; } else q.m.visible = Math.hypot(cam.x - q.x, cam.y * 0.8, cam.z - q.z) < 700; // de lejos una mata no se distingue
    if (u && u.de === this.mallas && u.R === R && Math.hypot(u.x - cam.x, u.y - cam.y, u.z - cam.z) < 16) return; this.ultimo = { de: this.mallas, R, x: cam.x, y: cam.y, z: cam.z }; const r2 = R * R - (cam.y * 0.8) ** 2, r = Math.sqrt(Math.max(0, r2)), F = this.finos ??= new Map(), n = new Map();
    for (const { m, x, z, especie } of this.mallas) {
      const U = m.userData, A = m.instanceMatrix.array, T = (U.todas ??= A.slice()), N = T.length / 16; if (r2 <= 0 || Math.hypot(cam.x - x, cam.z - z) > r + CELDA * 0.75) { if (U.entera !== false) { U.entera = false; if (m.count !== N) { A.set(T); m.count = N; m.instanceMatrix.needsUpdate = true; } } continue; } U.entera = true; let k = 0;
      for (let i = 0; i < N; i++) { const o = i * 16, dx = T[o + 12] - cam.x, dz = T[o + 14] - cam.z; if (dx * dx + dz * dz < r2) { const c = `${especie}${dx < 0 ? 0 : 1}${dz < 0 ? 0 : 2}`; let l = n.get(c); if (!l) n.set(c, (l = [])); l.push(T.subarray(o, o + 16)); } else A.set(T.subarray(o, o + 16), k++ * 16); } m.count = k; m.instanceMatrix.needsUpdate = true;
    }
    for (const [c, m] of F) if (!n.has(c)) m.visible = false;
    for (const [c, l] of n) { const e = c.slice(0, -2); let m = F.get(c); if (!m || m.instanceMatrix.count < l.length) { if (m) { this.grupo.remove(m); m.dispose(); } m = new THREE.InstancedMesh(this.formas[e], this.hoja, Math.ceil(l.length * 1.5) + 16); m.customDepthMaterial = this.sombra; m.castShadow = true; m.userData.sombra = this.formas[`${e}-lejos`]; F.set(c, m); this.grupo.add(m); } m.visible = true; l.forEach((q, i) => m.instanceMatrix.array.set(q, i * 16)); m.count = l.length; m.instanceMatrix.needsUpdate = true; m.boundingSphere = new THREE.Sphere(new THREE.Vector3(cam.x + (c.at(-2) === '1' ? r / 2 : -r / 2), 5, cam.z + (c.at(-1) === '2' ? r / 2 : -r / 2)), r * 0.71 + 14); }
  }
}
