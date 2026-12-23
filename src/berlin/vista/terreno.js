// Suelo, río, canales, parques con tilos y la ciudad que sigue más allá del plano.
import * as THREE from 'three';
import { arboles as formas, matHojas } from '../../vista/arboles.js';
import { conDetalle } from '../../vista/detalle.js';
import { Piezas } from '../../vista/geometria.js';
import { ondas } from '../../vista/texturas.js';
import { conNieve, pelado } from './texturas.js';

const pares = (a) => { const r = []; for (let i = 0; i < a.length; i += 2) r.push([a[i], a[i + 1]]); return r; };
const azar = (n) => { const s = Math.sin(n * 91.7 + 2.1) * 43758.5453; return s - Math.floor(s); };
const HONDO = 3.4, CELDA = 480;
export const dentro = (P, x, y) => { let d = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [c, e] = P[j]; if (b > y !== e > y && x < ((c - a) * (y - b)) / (e - b) + a) d = !d; } return d; };

export class Terreno {
  constructor(mapa, ancho = 3072) {
    this.mapa = mapa; this.grupo = new THREE.Group(); const [x0, y0, x1, y1] = mapa.limite; this.lienzo = document.createElement('canvas'); this.lienzo.width = ancho; this.lienzo.height = Math.round((ancho * (y1 - y0)) / (x1 - x0));
    this.tex = new THREE.CanvasTexture(this.lienzo); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 4;
    const g = new THREE.PlaneGeometry(x1 - x0, y1 - y0); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, -(y0 + y1) / 2);
    this.suelo = new THREE.Mesh(g, conNieve(conDetalle(new THREE.MeshLambertMaterial({ map: this.tex, alphaTest: 0.5 }), 'campo'), false, 'suelo')); this.suelo.receiveShadow = true; this.grupo.add(this.suelo);
    const n = ondas(); n.repeat.set(1, 1); this.ondas = n; this.agua = new THREE.MeshStandardMaterial({ color: '#3c4a48', normalMap: n, normalScale: new THREE.Vector2(0.12, 0.12), roughness: 0.22, metalness: 0.05 });
    const a = new Piezas(); a.cuadro([x0, y0, -HONDO], [x1, y0, -HONDO], [x1, y1, -HONDO], [x0, y1, -HONDO], [0, 0, 1], [[0, 0], [(x1 - x0) / 27, 0], [(x1 - x0) / 27, (y1 - y0) / 27], [0, (y1 - y0) / 27]]); this.grupo.add(a.malla(this.agua));
    const m = new Piezas(); for (const q of mapa.agua) for (const l of q) { m.tinte('#9a9084').paredes([pares(l)], -HONDO - 0.2, 0.7); } const muros = m.malla(conDetalle(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 'fino')); this.grupo.add(muros);
    this.afueras(); this.parques = mapa.parques.map(([nombre, a]) => ({ nombre, a: a.flat().map(pares).sort((p, q) => q.length - p.length) })); this.formas = formas(); this.hojas = matHojas(); const antes = this.hojas.onBeforeCompile;
    this.hojas.onBeforeCompile = (s) => { antes(s); s.uniforms.pelado = pelado; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float pelado;').replace('#include <color_fragment>', '#include <color_fragment>\nif (vHoja > .2) { if (hoja3(floor(vL * 5.) + 3.) < pelado) discard; diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(.3, .5, .2))), diffuseColor.rgb, .55) * .55; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.5, 1.02, .62), smoothstep(.0, .5, pelado)); }'); }; this.hojas.customProgramCacheKey = () => 'tilo';
    this.mallas = []; this.fase = '';
  }
  /** Bosque, campos y bloques lejanos para que Berlín no se acabe en un borde. */
  afueras() {
    const [x0, y0, x1, y1] = this.mapa.limite, F = 7000, s = new Piezas(); s.tinte('#6f6a5c'); for (const q of [[x0 - F, y0 - F, x0, y1 + F], [x1, y0 - F, x1 + F, y1 + F], [x0, y1, x1, y1 + F], [x0, y0 - F, x1, y0]]) s.tapa([[[q[0], q[1]], [q[2], q[1]], [q[2], q[3]], [q[0], q[3]]]], -0.1);
    const m = s.malla(conNieve(conDetalle(new THREE.MeshLambertMaterial({ vertexColors: true }), 'campo'), false, 'lejos')); this.grupo.add(m);
    const N = 5200, casa = new Piezas(), g = this.formaLejos(casa), mat = conNieve(conDetalle(new THREE.MeshLambertMaterial({ vertexColors: true }), 'fino'), false, 'casas'), antes = mat.onBeforeCompile;
    mat.onBeforeCompile = (s, r) => { antes.call(mat, s, r); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vMetro;').replace('#include <project_vertex>', '#include <project_vertex>\nvMetro = vec2((abs(normal.x) > .5 ? position.z * length(instanceMatrix[2].xyz) : position.x * length(instanceMatrix[0].xyz)) + 60., position.y * length(instanceMatrix[1].xyz));');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vMetro;').replace('#include <alphatest_fragment>', `#include <alphatest_fragment>
      if (abs(vNormalM.y) < .3) { vec2 v = vec2(vMetro.x / 3.1, vMetro.y / 3.5), h = fract(v), w = fwidth(v); float hay = smoothstep(.3 - w.x, .3 + w.x, h.x) * (1. - smoothstep(.7 - w.x, .7 + w.x, h.x)) * smoothstep(.28 - w.y, .28 + w.y, h.y) * (1. - smoothstep(.82 - w.y, .82 + w.y, h.y));
        diffuseColor.rgb *= mix(1., .3 + .25 * azar2(floor(v)), hay * (1. - smoothstep(.5, 1.4, max(w.x, w.y)))) * 1. * (.8 + .2 * smoothstep(0., 5., vMetro.y)); }`); };
    const casas = this.lejos = new THREE.InstancedMesh(g, mat, N), M = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color(), Y = new THREE.Vector3(0, 1, 0); let i = 0;
    // manzanas alineadas con calles entre medias, más claras cuanto más lejos
    const celdas = []; for (let u = -52; u <= 52; u++) for (let w = -48; w <= 48; w++) { const cu = u * 66 + 215, cw = w * 58 - 45, G = 0.21, x = cu * Math.cos(G) - cw * Math.sin(G), y = cu * Math.sin(G) + cw * Math.cos(G), f = Math.max(x0 - x, x - x1, y0 - y, y - y1), k = u * 131 + w * 17; if (f < 34 || f > 1300 || azar(k * 7) < (f / 1300) ** 1.6 || azar(Math.floor(u / 5) * 13 + Math.floor(w / 5) * 7) < 0.13) continue; celdas.push([f, x, y, k, G]); }
    for (const [, x, y, k, G] of celdas.sort((a, b) => a[0] - b[0])) for (const d of [-1, 1]) { if (i >= N || azar(k * 3 + d) < 0.14) continue; q.setFromAxisAngle(Y, G); const o = d * 15; M.compose(new THREE.Vector3(x - o * Math.sin(G), 0, -(y + o * Math.cos(G))), q, new THREE.Vector3(38 + azar(k * 5 + d) * 14, 12 + azar(k * 11 + d) * 7, 11.5 + azar(k * 13) * 2)); casas.setMatrixAt(i, M); casas.setColorAt(i, c.set(['#a39684', '#94877a', '#8a7a6c', '#9d8b76', '#7c6a60'][(k + d + 9999) % 5])); i++; }
    casas.count = i;
    casas.frustumCulled = false; this.grupo.add(casas);
  }
  /** Casa lejana de un metro por lado: paredes y tejado a dos aguas. */
  formaLejos(s) {
    const p = -0.5, q = 0.5, h = 0.8; s.tinte('#ffffff').cuadro([p, p, 0], [q, p, 0], [q, p, h], [p, p, h], [0, -1, 0]); s.cuadro([q, q, 0], [p, q, 0], [p, q, h], [q, q, h], [0, 1, 0]);
    for (const [x, n] of [[p, -1], [q, 1]]) s.cuadro([x, -n * p * -1, 0], [x, n * p * -1, 0], [x, n * p * -1, h], [x, -n * p * -1, h], [n, 0, 0]);
    s.tinte('#8f6a5c').cuadro([p, p, h], [q, p, h], [q - 0.02, 0, 1], [p + 0.02, 0, 1], [0, -0.35, 0.94]); s.cuadro([q, q, h], [p, q, h], [p + 0.02, 0, 1], [q - 0.02, 0, 1], [0, 0.35, 0.94]);
    s.tinte('#a99b8c'); s.cuadro([p, p, h], [p, q, h], [p + 0.02, 0, 1], [p + 0.02, 0, 1], [-1, 0, 0]); s.cuadro([q, q, h], [q, p, h], [q - 0.02, 0, 1], [q - 0.02, 0, 1], [1, 0, 0]); return s.malla(new THREE.MeshLambertMaterial()).geometry;
  }
  /** El parque central se quedó sin árboles: se quemaron en las estufas y se plantaron patatas. Los tilos nuevos van creciendo. */
  pintar(P) {
    const anyo = 1945 + (P.mes + 6) / 12, fase = anyo < 1949.2 ? 0 : anyo < 1956 ? 1 : 2; if (this.fase === fase) return false; this.fase = fase;
    const { lienzo: c, mapa } = this, g = c.getContext('2d'), [x0, , , y1] = mapa.limite, k = c.width / (mapa.limite[2] - x0), X = (x) => (x - x0) * k, Y = (y) => (y1 - y) * k; const camino = (l) => { g.beginPath(); for (const a of l) { a.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.closePath(); } };
    g.globalCompositeOperation = 'source-over'; g.fillStyle = ['#716a5d', '#76725f', '#757762'][fase]; g.fillRect(0, 0, c.width, c.height);
    for (let i = 0; i < 2600; i++) { const x = azar(i) * c.width, y = azar(i * 2.3) * c.height, r = (8 + azar(i * 5) * 34) * k; g.globalAlpha = 0.24; g.fillStyle = fase ? ['#6b7049', '#8d8570', '#667345', '#857a63', '#75804f'] : ['#625c50', '#867c6b', '#6a6a4c', '#80715e', '#5b554b'][i % 5]; g.beginPath(); g.ellipse(x, y, r, r * 0.6, azar(i) * 3, 0, 7); g.fill(); } g.globalAlpha = 1;
    for (const q of this.parques) { const campo = q.nombre.startsWith('Tempelhofer'); camino(q.a); g.fillStyle = campo ? '#666d47' : fase ? '#4b5a35' : '#5f5c42'; g.fill('evenodd'); g.save(); g.clip('evenodd');
      if (!fase && !campo) for (let i = 0; i < 900; i++) { const [x, y] = q.a[0][i % q.a[0].length], px = X(x + (azar(i) - 0.5) * 900), py = Y(y + (azar(i * 3) - 0.5) * 700); g.save(); g.translate(px, py); g.rotate(azar(Math.floor(i / 30)) * 1.5); g.fillStyle = ['#55643a', '#5e4f3a', '#666c42', '#524634'][i % 4]; g.fillRect(0, 0, 13 * k, 7 * k); g.restore(); }
      else if (!campo) { g.strokeStyle = '#b6a784'; g.lineWidth = 3 * k; const xs = q.a[0].map((p) => p[0]), ys = q.a[0].map((p) => p[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2; for (let i = 0; i < 7; i++) { const a = i * 0.9; g.beginPath(); g.moveTo(X(cx - Math.cos(a) * 900), Y(cy - Math.sin(a) * 700)); g.quadraticCurveTo(X(cx + azar(i) * 160), Y(cy + azar(i * 3) * 160), X(cx + Math.cos(a) * 900), Y(cy + Math.sin(a) * 700)); g.stroke(); } }
      if (campo) { g.strokeStyle = '#a09c90'; g.lineWidth = 22 * k; const xs = q.a[0].map((p) => p[0]), ys = q.a[0].map((p) => p[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2 + 90, cy = (Math.min(...ys) + Math.max(...ys)) / 2 - 42; for (const d of [-34, 34]) { g.beginPath(); g.moveTo(X(cx - 340), Y(cy + d)); g.lineTo(X(cx + 340), Y(cy + d)); g.stroke(); } this.pista = [cx, cy]; }
      g.restore(); }
    // plaza empedrada alrededor de cada monumento
    for (const [n, h] of Object.entries(mapa.hitos)) { if (n === 'victoria' || n === 'tempelhof') continue; const M = 9, w = (h[2] + 2 * M) * k, b = (h[3] + 2 * M) * k; g.save(); g.translate(X(h[0]), Y(h[1])); g.rotate((-h[4] * Math.PI) / 180); g.fillStyle = fase ? '#a39a88' : '#857c6c'; g.fillRect(-w / 2, -b / 2, w, b); g.strokeStyle = fase ? '#8b8271' : '#6f675a'; g.lineWidth = 0.7 * k; for (let i = -w / 2; i <= w / 2; i += 6 * k) { g.beginPath(); g.moveTo(i, -b / 2); g.lineTo(i, b / 2); g.stroke(); } for (let i = -b / 2; i <= b / 2; i += 6 * k) { g.beginPath(); g.moveTo(-w / 2, i); g.lineTo(w / 2, i); g.stroke(); } g.lineWidth = 1.6 * k; g.strokeRect(-w / 2, -b / 2, w, b); g.restore(); }
    for (const p of P.red.parcelas.values()) { g.save(); g.translate(X(p.x), Y(p.y)); g.rotate(-p.r); g.globalAlpha = 0.55; g.fillStyle = ['#6c6559', '#756c5f', '#665f55'][p.id % 3]; g.fillRect(-13.5 * k, -13.5 * k, 27 * k, 27 * k); g.restore(); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out'; for (const q of mapa.agua) { camino(q.map(pares)); g.fill('evenodd'); } g.globalCompositeOperation = 'source-over'; this.tex.needsUpdate = true; return true;
  }
  /** Tilos de calles y parques, repartidos en celdas para dibujar solo los que se ven. */
  plantar(P, deCalle, sueltos, cuanto = 1) {
    const anyo = 1945 + (P.mes + 6) / 12, talla = (t) => Math.min(1, 0.3 + Math.max(0, anyo - 1949) * 0.07 * t), L = []; let n = 0;
    for (const a of deCalle) { n++; if (azar(n * 1.7) > (anyo < 1949 ? 0.3 : 0.92) * cuanto) continue; L.push([a.x, a.y, a.h, (7.5 + azar(n) * 2) * (anyo < 1949 ? 0.95 : azar(n * 1.7) < 0.3 ? 1 : talla(1)), n]); } for (const [x, y, h, e] of sueltos) L.push([x, y, h, e * Math.max(0.55, talla(1.2)), ++n]);
    for (const q of this.parques) { if (q.nombre.startsWith('Tempelhofer')) continue; const xs = q.a[0].map((p) => p[0]), ys = q.a[0].map((p) => p[1]), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), d = Math.max(...ys), N = Math.min(1500, ((b - a) * (d - c)) / 210) * cuanto; for (let i = 0; i < N; i++) { const x = a + azar(i * 1.3 + a) * (b - a), y = c + azar(i * 2.7 + c) * (d - c); if (anyo < 1949.2 && azar(i * 9.1) > 0.09) continue; if (!dentro(q.a[0], x, y) || P.red.tramoEn(x, y, 6)) continue; L.push([x, y, 0, (9 + azar(i * 5) * 5) * (azar(i * 9.1) < 0.09 ? 1 : talla(1)), i]); } }
    // un árbol no comparte sitio con un monumento ni con una casa
    const H = Object.values(this.mapa.hitos), libre = ([x, y], i) => { if (H.some((h) => Math.abs(x - h[0]) < h[2] / 2 + 2 && Math.abs(y - h[1]) < h[3] / 2 + 2)) return false; if (i >= deCalle.length) return true; const p = P.red.parcelaEn(x, y); return !p || p.d === 3 || Math.max(Math.abs((x - p.x) * Math.cos(p.r) + (y - p.y) * Math.sin(p.r)), Math.abs(-(x - p.x) * Math.sin(p.r) + (y - p.y) * Math.cos(p.r))) > 13.5; };
    L.splice(0, L.length, ...L.filter(libre));
    for (const { m } of this.mallas) { this.grupo.remove(m); m.dispose(); } this.mallas = []; const C = new Map(); for (const a of L) { const k = `${Math.floor(a[0] / CELDA)},${Math.floor(a[1] / CELDA)}`; (C.get(k) ?? C.set(k, []).get(k)).push(a); } const M = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);
    for (const l of C.values()) { const m = new THREE.InstancedMesh(this.formas['arbol-lejos'], this.hojas, l.length); let sx = 0, sy = 0; l.forEach(([x, y, h, e, i], j) => { sx += x; sy += y; q.setFromAxisAngle(Y, i * 2.4); M.compose(new THREE.Vector3(x, h, -y), q, new THREE.Vector3(e, e * (0.92 + azar(i) * 0.2), e)); m.setMatrixAt(j, M); }); m.castShadow = true; m.computeBoundingSphere(); this.grupo.add(m); this.mallas.push({ m, x: sx / l.length, z: -sy / l.length }); }
  }
  cerca(cam) { for (const { m, x, z } of this.mallas) { const g = this.formas[Math.hypot(cam.x - x, cam.y * 0.8, cam.z - z) < 420 ? 'arbol' : 'arbol-lejos']; if (m.geometry !== g) m.geometry = g; } }
  mover(dt) { this.ondas.offset.x += dt * 0.012; this.ondas.offset.y += dt * 0.005; }
}
