// El puerto entero, hecho de geometría: suelo y viales de cada etapa, garita, tinglados, patios de contenedores, grúas, la Marina, la ZAL y la ampliación.
// Lo que se ve apilado es la mercancía que hay de verdad en la partida. El plano está en src/simulacion/muelles.js.
import * as THREE from 'three';
import { matHojas } from './arboles.js';
import { conDetalle } from './detalle.js';
import { rotulo } from './enseres.js';
import { Piezas } from './geometria.js';
import { Camino, curva, orto } from './trazos.js';
import { corona, pila, tubo } from './rotondas.js';
import { vehiculo } from './vehiculos.js';
import { orillas } from '../simulacion/vias.js';
import { agua, ATRAQUES, barcos, NORTE, orla, rutaBarco, SUELOS, TERMINALES, TINGLADOS, VIALES } from '../simulacion/muelles.js';
import { aforo, dentroDe, propia, puertoDe, ZAL } from '../simulacion/puerto.js';

const CICLO = 260, azar = (n) => { const s = Math.sin(n * 91.7) * 43758.5453; return s - Math.floor(s); };
const CAJAS = ['#8c2f22', '#24507a', '#b9762a', '#3f6b49', '#8a8b86', '#6a2a3a', '#d0c9b6', '#2f7d86', '#a8442c', '#c9a13b'].map((c) => new THREE.Color(c));
const FIRME = { puerta: '#a29782', sur: '#8d8a82', levante: '#7c7f81', xita: '#888a8a', felipe: '#77797c', norte: '#7f8183' };
const LARGA = 12.2, ANCHA = 2.44, ALTA = 2.6;

/** Chapa ondulada del contenedor, calculada en la tarjeta: de cerca se ven las ondas y las barras de la puerta; de lejos se funden sin parpadear. */
function matCaja() {
  const m = new THREE.MeshLambertMaterial();
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vC, vN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvC = position; vN = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vC, vN;').replace('#include <color_fragment>', `#include <color_fragment>
      { float a = vC.x * 2.9, w = fwidth(a), f = 1. - smoothstep(.25, .8, w), o = smoothstep(.16, .3, abs(fract(a) - .5));
        if (abs(vN.x) < .5) diffuseColor.rgb *= 1. - .2 * o * f; else { float z = vC.z * 1.64, q = smoothstep(.05 + fwidth(z), .05, abs(abs(z) - .9)) + smoothstep(.04 + fwidth(z), .04, abs(z)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.55), .45 * min(1., q)); }
        float b = min(min(6.1 - abs(vC.x), 99.), min(vC.y, 2.6 - vC.y)), bb = fwidth(vC.y) + fwidth(vC.x); diffuseColor.rgb *= 1. - .35 * (1. - smoothstep(.1, .1 + bb, b)) * (1. - smoothstep(.5, 1.6, bb)); }`);
  };
  m.customProgramCacheKey = () => 'contenedor'; return m;
}
const trozo = (p, q, w) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, x = (-(q[1] - p[1]) / d) * w, y = ((q[0] - p[0]) / d) * w; return [[p[0] + x, p[1] + y], [p[0] - x, p[1] - y], [q[0] - x, q[1] - y], [q[0] + x, q[1] + y]]; };
const lejosDe = (l, x, y) => { let m = 1e9; for (let i = 1; i < l.length; i++) { const [a, b] = [l[i - 1], l[i]], X = b[0] - a[0], Y = b[1] - a[1], u = Math.max(0, Math.min(1, ((x - a[0]) * X + (y - a[1]) * Y) / (X * X + Y * Y || 1))); m = Math.min(m, Math.hypot(a[0] + X * u - x, a[1] + Y * u - y)); } return m; };
/** Ejes de una terminal: u a lo largo del muelle, v tierra adentro. */
const eje = ({ q: [a, b], lado }) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, vx = -uy * lado, vy = ux * lado; return { L, r: Math.atan2(uy, ux), lado, en: (u, v) => [a[0] + ux * u + vx * v, a[1] + uy * u + vy * v] }; };

export class Puerto {
  constructor(modelos) {
    this.grupo = new THREE.Group(); this.sello = ''; this.fijo = null; this.b = []; this.modelos = modelos;
    this.obra = conDetalle(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 'calle'); this.liso = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    const crea = (g, n, mat = this.liso, sombra = true) => { const m = new THREE.InstancedMesh(g, mat, n); m.count = 0; m.frustumCulled = false; m.castShadow = sombra; m.receiveShadow = true; this.grupo.add(m); return m; }; this.crea = crea;
    this.m = { mercante: crea(modelos.mercante, 10), portacontenedores: crea(modelos.portacontenedores, 14) };
    const caja = new THREE.BoxGeometry(LARGA, ALTA, ANCHA); caja.translate(0, ALTA / 2, 0); this.cajas = crea(caja, 17000, matCaja()); this.cajas.setColorAt(0, CAJAS[0]); this.cajas.castShadow = true;
    const p = new Piezas(), o = orto(p, 0, 0, 0); o.caja(-1.1, -0.9, 1.1, 0.9, 0, 0.16, '#7a5f42'); o.caja(-1, -0.8, 1, 0.8, 0.16, 1, '#c08a4a', '#8a6236'); for (const [x, y] of [[-0.5, -0.4], [0.5, -0.4], [-0.5, 0.4], [0.5, 0.4]]) o.caja(x - 0.42, y - 0.34, x + 0.42, y + 0.34, 1, 1.24, '#e0882a', '#ee9a35'); this.pales = crea(p.malla(this.liso).geometry, 700);
    const a = new Piezas(), w = orto(a, 0, 0, 0); w.caja(-2.1, -0.85, 2.1, 0.85, 0.25, 0.85, '#ffffff'); w.caja(-1.5, -0.76, 0.9, 0.76, 0.85, 1.4, '#3a4a52', '#ffffff'); for (const x of [-1.3, 1.3]) w.caja(x - 0.32, -0.9, x + 0.32, 0.9, 0, 0.62, '#26282a'); this.coches = crea(a.malla(this.liso).geometry, 5200); this.coches.setColorAt(0, CAJAS[0]);
    this.camion = crea(vehiculo('camion').malla(this.liso).geometry, 30); this.camion.setColorAt(0, CAJAS[0]); this.tractor = crea(vehiculo('trailer').malla(this.liso).geometry, 170); this.tractor.setColorAt(0, CAJAS[0]); // dentro del recinto
    const v = new Piezas(); this.velero(v); this.veleros = crea(v.malla(this.liso).geometry, 280);
    const r = new THREE.DodecahedronGeometry(2.6); r.scale(1.2, 0.8, 1); this.rocas = crea(r, 2600, new THREE.MeshLambertMaterial({ color: '#8f8a80', flatShading: true }), false);
    this.hoja = matHojas(); this.plantas = {}; for (const [k, n] of [['palmera', 160], ['pino', 260], ['naranjo', 200]]) this.plantas[k] = crea(modelos[k === 'palmera' ? k : `${k}-lejos`], n, this.hoja);
    this.rutas = ATRAQUES.map((a, i) => new Camino(rutaBarco(i)));
  }

  estado(P) {
    const Q = puertoDe(P), A = aforo(P), b = barcos(P), moderno = Q.hechas.includes('sur'), sello = `${Q.hechas.join()}|${Q.mas}|${Q.obra?.id}`; this.b = b; this.moderno = moderno;
    if (sello !== this.sello || this.mapa !== P.red.mapa) { this.sello = sello; this.mapa = P.red.mapa; this.hechas = new Set(Q.hechas); this.construir(Q); this.carga = null; }
    const lleno = A.cabe ? Math.min(1, Q.hay / A.cabe) : 0, n = Q.hechas.includes('puerta') ? Math.round(Math.max(2, Math.min(moderno ? 34 : 9, 2 + propia(P) / 190))) : 0, carga = `${Math.round(lleno * 50)}|${n}`; if (carga === this.carga) return; this.carga = carga;
    this.coches.count = Math.round(this.nCoches * (0.3 + 0.7 * lleno)); this.cajas.count = Math.round(this.sitios * (0.1 + 0.9 * lleno)) * (this.sitios ? 1 : 0); this.pales.count = Math.round(this.nPales * (Q.hechas.length ? 0.15 + 0.85 * lleno : 0.06)); this.nCamiones = this.vueltas.length ? n : 0;
  }

  construir(Q) {
    const { mapa } = this, va = (k) => this.hechas.has(k), mar = this.mar ??= agua(mapa); if (this.fijo) for (const m of [this.fijo, this.alza]) { this.grupo.remove(m); m.geometry.dispose(); }
    const s = new Piezas(), f = new Piezas(); this.plantados = { palmera: [], pino: [], naranjo: [] }; // s: suelos con grano; f: lo que se levanta
    // cantiles de todos los muelles y la escollera de los diques
    const rocas = []; for (const [a, b, c, d] of orillas(mapa)) {
      const L = Math.hypot(c - a, d - b); if (Math.min(b, d) < -5000 || L < 5 || a > 6990) continue; const dique = (a > 5655 && c > 5655) || (Math.min(a, c) > 4300 && Math.max(b, d) > -640 && Math.max(a, c) < 5150) || (a < 5660 && c < 5660 && Math.min(a, c) > 4640 && Math.max(b, d) < -3440);
      orto(s, (a + c) / 2, (b + d) / 2, Math.atan2(d - b, c - a)).caja(-L / 2 - 1, -1.6, L / 2 + 1, 1.6, -0.8, 0.42, '#a9a192', '#c6bead');
      if (dique) for (let k = 2; k < L; k += 5.5) { const x = a + ((c - a) * k) / L, y = b + ((d - b) * k) / L, nx = -(d - b) / L, ny = (c - a) / L, w = mar(x + nx * 6, y + ny * 6) ? 1 : -1; for (const e of [2.4, 6]) rocas.push([x + nx * w * e + azar(k + a) * 2, y + ny * w * e + azar(k + b) * 2, e > 3 ? -1.4 : -0.4]); }
    }
    this.pon(this.rocas, rocas, (q, i) => [q[0], q[1], q[2], azar(i) * 6, 0.8 + azar(i * 3) * 0.6]);
    // suelo firme
    this.viales = VIALES.filter((v) => va(v.de)); const firmes = []; for (const S of SUELOS) if (va(S.de) || S.de === 'puerta') { const p = [...orla(mapa, S.a, S.b, S.por), ...S.cierra]; firmes.push(p); s.tinte(FIRME[S.de]).tapa([p], 0.14); }
    if (va('norte')) { firmes.push(NORTE); s.tinte(FIRME.norte).tapa([NORTE], 0.58); s.tinte('#b4ac9c').paredes([NORTE], -3, 0.58); for (let i = 3; i < 5; i++) { const [a, b] = [NORTE[i], NORTE[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); orto(s, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(b[1] - a[1], b[0] - a[0])).caja(-L / 2, -1.6, L / 2, 1.6, -3, 0.95, '#a9a192', '#c6bead'); } }
    this.alto = (x, y) => (va('norte') && dentroDe(NORTE, x, y) ? 0.45 : 0);
    const pisa = (x, y) => firmes.some((p) => dentroDe(p, x, y)); this.pisa = pisa;
    for (const { p } of this.viales.length ? this.viales : VIALES.slice(0, 1)) this.vial(s, p);
    this.garita(f, s, va('puerta')); TINGLADOS.forEach((t) => { if (va('marina') && t.x === 3500) return; if (va(t.de) || t.de === 'puerta') this.tinglado(f, t); }); this.reloj(f); this.dique(f, va);
    const sitios = []; this.lotes = []; for (const T of TERMINALES) if (va(T.de)) this.terminal(s, f, T, sitios, Q.mas); this.campas = []; for (const T of TERMINALES) if (va(T.de)) this.relleno(s, f, T);
    this.campas.sort((a, b) => a[4] - b[4]); this.pon(this.coches, this.campas, (q) => [q[0], q[1], 0.25, q[2], 1]); const C = ['#f4f4f1', '#c9cdd0', '#8c2f22', '#2b4f7d', '#3a3f43', '#b9bdbd'].map((c) => new THREE.Color(c)); this.campas.slice(0, this.coches.count).forEach((q, i) => this.coches.setColorAt(i, C[q[3] % 6])); if (this.coches.instanceColor) this.coches.instanceColor.needsUpdate = true; this.nCoches = this.coches.count;
    this.colocar(sitios); this.acopios(va); this.marina(f, va('marina')); if (va('zal')) this.zal(s, f); if (Q.obra) this.obras(s, f, Q.obra.id.startsWith('mas') ? 'norte' : Q.obra.id);
    for (const [k, l] of Object.entries(this.plantados)) this.pon(this.plantas[k], l, (q, i) => [q[0], q[1], 0.1, azar(i) * 6, q[2] ?? 7]);
    this.fijo = s.malla(this.obra); this.alza = f.malla(this.liso); for (const m of [this.fijo, this.alza]) { m.receiveShadow = true; this.grupo.add(m); } this.alza.castShadow = true; this.vueltas = this.viales.map((v) => this.vuelta(v)); this.mide = { trozos: s.pos.length / 9, alza: f.pos.length / 9, sitios: this.sitios };
  }

  /** Coloca copias: cada una da [x, y, altura, giro, tamaño]. */
  pon(m, l, f) { const M = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), e = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0); m.count = Math.min(l.length, m.instanceMatrix.count); for (let i = 0; i < m.count; i++) { const [x, y, z, r, k] = f(l[i], i); M.compose(v.set(x, z, -y), q.setFromAxisAngle(Y, r), e.setScalar(k)); m.setMatrixAt(i, M); } m.instanceMatrix.needsUpdate = true; }

  vial(s, p, w = 7) {
    const H = (q) => this.alto(q[0], q[1]), l = curva(p, 18); for (let i = 1; i < l.length; i++) { s.tinte('#56595c').tapa([trozo(l[i - 1], l[i], w)], 0.24 + H(l[i])); } for (const q of l.slice(1, -1)) corona(s.tinte('#56595c'), q[0], q[1], 0, w, 0.24 + H(q), 10);
    const c = new Camino(l); s.tinte('#e6e3d8'); for (let d = 4; d + 4 < c.largo; d += 9) { const a = c.en(d), b = c.en(d + 3.6); s.tapa([trozo(a, b, 0.13)], 0.32 + H(b)); } for (const k of [-1, 1]) for (let d = 0; d + 12 < c.largo; d += 12) { const a = c.en(d), b = c.en(d + 12), q = (z) => [z[0] - Math.sin(z[2]) * (w - 0.7) * k, z[1] + Math.cos(z[2]) * (w - 0.7) * k]; s.tapa([trozo(q(a), q(b), 0.12)], 0.32 + H(b)); }
  }

  /** La puerta de camiones: cuatro carriles, garitas, báscula y marquesina. Ya está hecha en 1964; la barrera se levanta cuando la pagas. */
  garita(f, s, si) {
    const o = orto(f, 3104, -686, 0), c = '#efe3c8'; s.tinte('#64676a').tapa([[[3090, -700], [3122, -700], [3122, -671], [3090, -671]]], 0.27);
    for (const v of [-13, 13]) o.caja(-5, v - 2.2, 5, v + 2.2, 0, 4.6, c, '#b9643f'); for (const u of [-7, 7]) for (const v of [-13, 0, 13]) o.caja(u - 0.35, v - 0.35, u + 0.35, v + 0.35, 0, 6.4, '#4c5d66'); o.caja(-8.5, -15.5, 8.5, 15.5, 6.4, 7.3, '#f2efe6', '#c9c4b6'); o.caja(-8.7, -15.7, -8.4, 15.7, 6.5, 8.6, '#1f5fa8'); o.caja(8.4, -15.7, 8.7, 15.7, 6.5, 8.6, '#1f5fa8');
    o.caja(-3, -1.3, 3, 1.3, 0, 3.4, '#f4f1e8', '#4c5d66'); for (const k of [-1, 1]) { o.caja(-2.6, k * 1.32 - 0.03, 2.6, k * 1.32 + 0.03, 1.2, 2.6, '#49606a'); o.caja(-3.06, k * 0.6 - 0.5, -3.01, k * 0.6 + 0.4, 1.2, 2.6, '#49606a'); }
    for (const v of [-10.5, -1.8, 1.8, 10.5]) { o.caja(-5.2, v - 0.25, -4.6, v + 0.25, 0, 1.3, '#e0a11b'); const q = v < 0 ? (v < -5 ? 1 : -1) : v > 5 ? -1 : 1, a = [...o.en(-4.9, v), 1.15]; if (si) { for (let i = 0; i < 4; i++) f.tinte(i % 2 ? '#f4f1e8' : '#c8342b').barra([a[0], a[1] + q * i * 0.5, a[2] + i * 0.85], [a[0], a[1] + q * (i + 1) * 0.5, a[2] + (i + 1) * 0.85], 0.16); } else for (let i = 0; i < 4; i++) f.tinte(i % 2 ? '#f4f1e8' : '#c8342b').barra([a[0], a[1] + q * i, a[2]], [a[0], a[1] + q * (i + 1), a[2]], 0.16); }
    const caras = (giro, u) => { const k = orto(f, 3104 + u, -686, giro); const r = { en: k.en, n: (a, b) => [a * Math.cos(giro) - b * Math.sin(giro), a * Math.sin(giro) + b * Math.cos(giro), 0], por: () => f, caja: k.caja, k: 1 }; rotulo(r, 'Port de València', 0, 0, 7, 1.15, '#ffffff'); }; caras(-Math.PI / 2, -8.75); caras(Math.PI / 2, 8.75);
    for (const [x0, y0, x1, y1] of [[3098, -670, 3098, -640], [3098, -702, 3098, -716]]) { const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 3); for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n; f.tinte('#8b9499').barra([x, y, 0], [x, y, 2.4], 0.14); } for (const z of [0.5, 1.4, 2.3]) f.tinte('#8b9499').barra([x0, y0, z], [x1, y1, z], 0.08); } // verja
    // aparcamiento de camiones y el bar
    const q = orto(s, 3178, -1128, -0.05); if (si) { s.tinte('#6a6d6f').tapa([[q.en(-52, -62), q.en(52, -62), q.en(52, 62), q.en(-52, 62)]], 0.2); s.tinte('#56595c').tapa([trozo(q.en(44, 40), [3262, -1030], 6)], 0.21); for (let v = -58; v <= 58; v += 4.8) for (const k of [-1, 1]) q.caja(k * 34 - 9, v - 0.08, k * 34 + 9, v + 0.08, 0.2, 0.27, '#e6e3d8'); this.parados = [-1, 1].flatMap((k) => Array.from({ length: 24 }, (_, i) => [...q.en(k * 34, -55.6 + i * 4.8), k > 0 ? Math.PI : 0])).filter((_, i) => azar(i * 7.3) < 0.55); const e = orto(f, ...q.en(0, 74), -0.05); e.caja(-13, -6, 13, 6, 0, 4, '#f0e2c2', '#b9643f'); e.caja(-13.4, -7.5, 13.4, -6, 3, 3.3, '#1f5fa8'); for (let u = -11; u < 11; u += 4.4) e.caja(u, -6.08, u + 3, -6, 0.9, 2.7, '#49606a'); } else this.parados = [];
  }

  reloj(f) { // edificio del reloj y el faro viejo
    const o = orto(f, 3088, -742, 0.08); o.caja(-9, -22, 9, 22, 0, 12, '#efe3c8', '#b9643f'); o.caja(-9.3, -22.3, 9.3, 22.3, 10.6, 11.4, '#d9a441'); for (let v = -19; v < 20; v += 5.4) if (Math.abs(v) > 5) for (const z of [1.6, 6.4]) { o.caja(8.9, v - 1, 9.15, v + 1.2, z, z + 3, '#49606a'); o.caja(-9.15, v - 1, -8.9, v + 1.2, z, z + 3, '#49606a'); }
    o.caja(-5, -5, 5, 5, 12, 25, '#f4ead2', '#b9643f'); o.caja(-5.2, -2.4, 5.2, 2.4, 18, 22.8, '#fbfaf4'); o.caja(-5.3, -0.2, 5.3, 0.2, 19.6, 22, '#26282a'); o.caja(-3, -3, 3, 3, 25, 29, '#e8dcc0', '#1f5fa8');
    this.faro(f, 3680, -666, 1); this.faro(f, 5602, -3612, 1.3); this.faro(f, 6538, -2448, 1.1);
  }
  faro(f, x, y, k) { for (let i = 0; i < 6; i++) tubo(f.tinte(i % 2 ? '#c8342b' : '#f4f1e8'), x, y, (3.2 - i * 0.28) * k, i * 3.2 * k, (i + 1) * 3.2 * k, 16, (2.92 - i * 0.28) * k); pila(f.tinte('#4c5d66'), x, y, 2.3 * k, 19.2 * k, 19.6 * k); pila(f.tinte('#ffe9a8'), x, y, 1.2 * k, 19.6 * k, 21.8 * k); tubo(f.tinte('#c8342b'), x, y, 1.6 * k, 21.8 * k, 23.4 * k, 14, 0.1); }

  dique(f, va) {
    ATRAQUES.forEach((a, i) => { if (i > 5 || !va(a.de) || va('marina')) return; const o = orto(f, a.x, a.y, a.r), lado = [1, -1, 1, -1, -1, -1][i], v = lado * 24; for (let u = -70; u <= 70; u += 14) pila(f.tinte('#2f3437'), ...o.en(u, v - lado * 3), 0.45, 0.2, 1.2, 8); for (const u of [-38, 6, 44]) this.grua(f, o, u, v + lado * 3, lado, (azar(i * 7 + u) - 0.5) * 1.6); });
    if (va('hidro')) for (const [x, y] of [[6590, -2390], [6672, -2190], [6772, -1940], [6868, -1715], [6950, -1520]]) { tubo(f.tinte('#eef0ef'), x, y, 2.8, 0, 82, 16, 1.5); f.tinte('#eef0ef').barra([x - 2, y - 5, 84], [x + 2, y + 5, 84], 4); for (let k = 0; k < 3; k++) { const a = k * 2.0944 + x, d = [Math.cos(a) * 0.93, Math.cos(a) * -0.37, Math.sin(a)]; for (let j = 0; j < 5; j++) f.barra([x - 2.3 + d[0] * j * 8, y - 5.8 + d[1] * j * 8, 84 + d[2] * j * 8], [x - 2.3 + d[0] * (j + 1) * 8, y - 5.8 + d[1] * (j + 1) * 8, 84 + d[2] * (j + 1) * 8], 2.6 - j * 0.42, 0.5); } }
  }

  /** Una terminal: raíles de grúa, patio de contenedores en calles, alumbrado, taller y oficinas. */
  terminal(s, f, T, sitios, mas) {
    const e = eje(T), { L } = e, Z = T.de === 'norte' ? 0.45 : 0, suelo = (u0, v0, u1, v1, h, c) => s.tinte(c).tapa([[e.en(u0, v0), e.en(u1, v0), e.en(u1, v1), e.en(u0, v1)]], h + Z), kg = T.k, otros = this.viales.map((v) => v.p), libre = (u0, v0, u1, v1, m = 4) => { for (const u of [u0 - m, (u0 + u1) / 2, u1 + m]) for (const v of [v0 - m, (v0 + v1) / 2, v1 + m]) { const [x, y] = e.en(u, v); if (!this.pisa(x, y) || otros.some((p) => lejosDe(p, x, y) < 13)) return false; } return true; };
    for (const v of [5, 5 + 18 * kg]) suelo(4, v - 0.5, L - 4, v + 0.5, 0.3, '#3d4144'); for (const v of [34, 40.6]) suelo(8, v - 0.14, L - 8, v + 0.14, 0.3, '#d9b13a'); for (let u = 12; u < L - 8; u += 16) { pila(f.tinte('#2f3437'), ...e.en(u, 2.2), 0.5, 0.2, 1.1, 8); }
    const n = T.gruas + (T.de === 'norte' ? mas : 0); for (let i = 0; i < n; i++) this.portico(f, { en: e.en }, ((i + 0.5 + (azar(i + L) - 0.5) * 0.4) / n) * L, 8, 1, kg);
    const via = T.de === 'felipe' && this.hechas.has('enchufe'), B = 10, R = 6, LB = B * 12.9, AB = R * 2.72, cal = 9.5; let k = 0;
    for (let v = 50; v + AB < T.fondo; v += AB + (k % 2 ? cal + 4 : cal), k++) {
      if (via && v + AB > 330 && v < 378) continue; let m = 0;
      for (let u = 16; u + LB < L + 130; u += LB + 17, m++) {
        if (!libre(u, v, u + LB, v + AB)) continue; suelo(u - 1.5, v - 1, u + LB + 1, v + AB + 1, 0.22, T.de === 'sur' ? '#a09b90' : '#96989a'); for (const w of [v - 1.3, v + AB + 1.2]) suelo(u - 1.5, w - 0.12, u + LB + 1, w + 0.12, 0.3, '#e3c04a');
        this.lotes.push([...e.en(u + LB / 2, v + AB / 2), LB / 2 + 6]); // se llena por pilas: tres filas de dos columnas suben a la vez, y unas pilas van antes que otras
        for (let i = 0; i < B; i++) for (let j = 0; j < R; j++) { const pila = azar((i >> 1) * 3.1 + (j / 3 | 0) * 7.7 + k * 13 + m * 29 + L), suelta = azar(i * 5.3 + j * 2.9 + k * 7 + m * 3) * 0.28; for (let z = 0; z < T.alto; z++) sitios.push([pila * 0.95 + suelta + z * 0.34, ...e.en(u + 6.3 + i * 12.9, v + 1.4 + j * 2.72), 0.24 + Z, e.r]); }
        if ((k + m * 3) % 4 === 1) this.pontona(f, e, u + 30 + azar(k + m) * 70, v, AB, this.hechas.has('solo') && T.de === 'norte');
      }
      if (k % 3 === 2) for (let u = 90; u < L; u += 220) if (libre(u, v - 6, u + 1, v - 5, 2)) { const [x, y] = e.en(u, v - 5.5); tubo(f.tinte('#a9b0b4'), x, y, 0.5, 0, 30, 8, 0.3); pila(f.tinte('#4a5358'), x, y, 2, 30.3, 30.9, 12); tubo(f.tinte('#fff3cf'), x, y, 1.7, 29.7, 30.3, 12); }
    }
    for (let u = 20, hecho = 0; u < L && hecho < 2; u += 40) for (const v of [T.fondo + 12, T.fondo - 60]) if (hecho < 2 && libre(u, v, u + 62, v + 26, 8) && !sitios.some((q) => Math.hypot(q[1] - e.en(u + 31, v + 13)[0], q[2] - e.en(u + 31, v + 13)[1]) < 52)) { const g = this.marco(f, e, u + 31, v + 13); if (hecho) { g.caja(-31, -13, 31, 13, 0, 11, '#c9cdd0', '#8f989d'); for (let a = -27; a < 27; a += 9) g.caja(a, -13.15, a + 6, -13, 0, 6, '#3f6b8c'); } else { g.caja(-20, -9, 20, 9, 0, 14, '#eceae2', '#b9bdbd'); for (const z of [1.2, 4.8, 8.4, 11.4]) g.caja(-20.1, -9.1, 20.1, 9.1, z, z + 1.7, '#3f5a68'); } hecho++; u += 90; }
    if (via) { for (const v of [338, 346, 354, 362]) for (let u = 30; u < L - 60; u += 24) if (libre(u, v, u + 24, v + 2, 1)) { suelo(u, v - 1.6, u + 24, v + 1.6, 0.26, '#8d8272'); for (const w of [-0.75, 0.75]) suelo(u, v + w - 0.08, u + 24, v + w + 0.08, 0.34, '#4b4540'); } for (let u = 60, i = 0; u < L - 300; u += 15.5, i++) for (const v of [338, 354]) if (libre(u - 7, v, u + 7, v + 2, 1) && azar(i + v) < 0.8) { const g = this.marco(f, e, u, v); g.caja(-7, -1.2, 7, 1.2, 0.8, 1.25, '#3a3f43'); sitios.push([-1, ...e.en(u, v), 1.25, e.r]); } for (let u = 40; u < L; u += 62) { const g = this.marco(f, e, u, 29); g.caja(-1.1, -0.8, 1.1, 0.8, 0.2, 2.6, '#2f8f63', '#e9efe9'); } }
  }
  /** Lo que queda de explanada: campas de coches nuevos para embarcar, silos de grano, depósitos, graneles y naves. */
  relleno(s, f, T) {
    if (T.de === 'norte') return this.campaNorte(s, f, eje(T));
    const e = eje(T), A = 92, B = 58, otros = this.viales.map((v) => v.p); let n = 0;
    for (let v = 44; v < 1000; v += B + 9) for (let u = -260; u < e.L + 420; u += A + 9) {
      let bien = true; for (const a of [0, 0.25, 0.5, 0.75, 1]) for (const b of [0, 0.5, 1]) { const [x, y] = e.en(u + a * A, v + b * B); if (bien && (!this.pisa(x, y) || otros.some((p) => lejosDe(p, x, y) < 15) || this.mar(...e.en(u + a * (A + 24) - 12, v + b * (B + 24) - 12)))) bien = false; } const [cx, cy] = e.en(u + A / 2, v + B / 2);
      if (!bien || this.lotes.some((l) => Math.abs((l[0] - cx) * Math.cos(e.r) + (l[1] - cy) * Math.sin(e.r)) < l[2] + A / 2 && Math.abs(-(l[0] - cx) * Math.sin(e.r) + (l[1] - cy) * Math.cos(e.r)) < (l[3] ?? 12) + B / 2)) continue;
      this.lotes.push([cx, cy, A / 2, B / 2]); const q = n++ % 9, o = orto(f, cx, cy, e.r), g = orto(s, cx, cy, e.r), firme = (c) => s.tinte(c).tapa([[g.en(-A / 2, -B / 2), g.en(A / 2, -B / 2), g.en(A / 2, B / 2), g.en(-A / 2, B / 2)]], 0.24);
      if (q === 2) { firme('#a8a294'); for (let i = 0; i < 7; i++) for (const k of [-1, 1]) { const p = o.en(-36 + i * 12, k * 7); tubo(f.tinte('#dcd8cb'), ...p, 5.6, 0.2, 30, 20); tubo(f.tinte('#c3beb0'), ...p, 5.7, 30, 32.4, 20, 0.6); } o.caja(-43, -1.6, 46, 1.6, 33, 36, '#b9c0c2', '#8f989d'); o.caja(41, -5, 50, 5, 0, 42, '#d2cec0', '#8f989d'); }
      else if (q === 5) { firme('#a39d90'); for (let i = 0; i < 4; i++) for (const k of [-1, 1]) { const p = o.en(-33 + i * 22, k * 13), c = (i + k) % 3 ? '#eceae2' : '#d8dedd'; tubo(f.tinte(c), ...p, 8.6, 0.2, 13, 26); tubo(f.tinte('#d3d3cb'), ...p, 8.6, 13, 14.4, 26, 0.5); tubo(f.tinte('#2b6ca3'), ...p, 8.68, 10.4, 11.6, 26); } for (const k of [-1, 1]) o.caja(-44, k * 26 - 0.3, 44, k * 26 + 0.3, 0, 1.6, '#b9b3a4'); }
      else if (q === 7) { firme('#9c978b'); [['#3b3a38', -28], ['#b8863f', 0], ['#d8d3c6', 28]].forEach(([c, x], i) => { const p = o.en(x, 0); tubo(f.tinte(c), ...p, 12.5, 0.2, 7.5 - i, 22, 0.8); o.caja(x - 13.6, -14, x - 13, 14, 0, 2.6, '#a9a192'); }); }
      else if (q === 4) { firme('#8f9294'); o.caja(-38, -20, 38, 20, 0, 11, '#dfe2e0', '#aab3b6'); o.caja(-38.2, -20.2, 38.2, 20.2, 8.6, 10.2, '#2b6ca3'); for (let x = -33; x < 32; x += 11) { o.caja(x, -20.3, x + 6, -20, 0.3, 6, '#55646b'); o.caja(x, 20, x + 6, 20.3, 0.3, 6, '#55646b'); } for (let x = -30; x < 32; x += 12) o.caja(x, -2, x + 7, 2, 11, 12, '#dff0f2', '#b9dbe2'); }
      else { firme('#8b8e90'); for (let j = 0; j < 9; j++) { const w = -25.5 + j * 6.2; g.caja(-44, w - 1.62, 44, w - 1.5, 0.24, 0.32, '#e6e3d8'); for (let i = 0; i < 31; i++) if (azar(i + j * 31 + n * 7) < 0.93) this.campas.push([...o.en(-42 + i * 2.8, w + 0.9), e.r + Math.PI / 2, (j >> 1) * 5 + n * 3 + (i >> 3), azar(n * 9 + (i >> 2) + j * 3)]); } }
    }
  }
  /** En la ampliación, que va algo más alta, solo coches nuevos y naves bajas. */
  campaNorte(s, f, e) { for (let u = 40; u < e.L - 60; u += 112) for (const v of [500, 572]) { const ok = [0, 0.5, 1].every((a) => [0, 1].every((b) => this.alto(...e.en(u + a * 100, v + b * 60)) && !this.viales.some((p) => lejosDe(p.p, ...e.en(u + a * 100, v + b * 60)) < 15))); if (!ok) continue; const o = orto(f, ...e.en(u + 50, v + 30), e.r); o.caja(-44, -22, 44, 22, 0.5, 12, '#e3e7e6', '#aab3b6'); o.caja(-44.2, -22.2, 44.2, 22.2, 9.4, 11, '#c8642b'); for (let x = -40; x < 38; x += 11) { o.caja(x, -22.3, x + 6, -22, 0.6, 6, '#55646b'); o.caja(x, 22, x + 6, 22.3, 0.6, 6, '#55646b'); } for (let x = -38; x < 36; x += 7) o.caja(x, -18, x + 5.6, 18, 12.1, 12.5, '#26405f', '#1d3f73'); } }
  marco(f, e, u, v) { return orto(f, ...e.en(u, v), e.lado > 0 ? e.r : e.r + Math.PI); }
  pontona(f, e, u, v, a, sola) { const c = sola ? '#eef0ef' : '#d9912b', P = (x, y, z) => [...e.en(u + x, v + y), z]; for (const y of [-3.2, a + 3]) { for (const x of [-5, 5]) f.tinte(c).barra(P(x, y, 0.3), P(x, y, 19), 1); f.barra(P(-5, y, 18.6), P(5, y, 18.6), 1.1); f.tinte('#2f3437').barra(P(-7, y, 1), P(7, y, 1), 1, 1.5); } for (const x of [-3.4, 3.4]) f.tinte(c).barra(P(x, -4, 19.6), P(x, a + 4, 19.6), 1, 1.6); f.tinte('#4a5358').barra(P(0, a * 0.4 - 2, 18.2), P(0, a * 0.4 + 2, 18.2), 4, 2); f.tinte('#333').barra(P(0, a * 0.4, 17), P(0, a * 0.4, 13.6), 0.3); }

  /** Huecos de contenedor, mezclados: al subir la carga se llenan patios y alturas a la vez. */
  colocar(l) { l.sort((a, b) => a[0] - b[0]); const M = this.cajas.instanceMatrix.count; this.sitios = Math.min(M, l.length); const m = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), e = new THREE.Vector3(1, 1, 1), Y = new THREE.Vector3(0, 1, 0), debajo = new Map(); l = l.slice(0, M); for (const c of l) { const k = `${c[1].toFixed(0)},${c[2].toFixed(0)}`, h = debajo.get(k) ?? 0; if (c[0] >= 0) { c[3] += h * ALTA; debajo.set(k, h + 1); } } l.forEach((c, i) => { m.compose(v.set(c[1], c[3], -c[2]), q.setFromAxisAngle(Y, c[4]), e); this.cajas.setMatrixAt(i, m); this.cajas.setColorAt(i, CAJAS[Math.floor(azar(i * 1.37) ** 1.3 * CAJAS.length)]); }); this.cajas.instanceMatrix.needsUpdate = true; this.cajas.instanceColor.needsUpdate = true; }

  /** Cajas de naranja junto a los barcos viejos. */
  acopios(va) { const l = []; if (!va('marina')) ATRAQUES.forEach((a, i) => { if (i > 5 || !(va(a.de) || i < 2)) return; const o = orto(new Piezas(), a.x, a.y, a.r), lado = [1, -1, 1, -1, -1, -1][i]; for (let k = 0; k < 22; k++) for (let j = 0; j < 2; j++) for (let z = 0; z < 2; z++) l.push([...o.en(-66 + k * 6.1, lado * (33.5 + j * 2.4)), 0.2 + z * 1.26, a.r, azar(k * 7 + i * 3 + j) + z * 0.9]); }); l.sort((a, b) => a[4] - b[4]); this.nPales = l.length; this.pon(this.pales, l, (q) => [q[0], q[1], q[2], q[3], 1]); }

  velero(s) { const o = orto(s, 0, 0, 0), A = [[-5.2, 1.3], [1, 1.5], [4, 0.9], [5.8, 0.05]]; for (let i = 0; i < 3; i++) for (const k of [-1, 1]) { const [a, b] = [A[i], A[i + 1]]; s.tinte('#f6f5f0').cuadro([a[0], a[1] * k * 0.6, -0.3], [b[0], b[1] * k * 0.6, -0.3], [b[0], b[1] * k, 1.1], [a[0], a[1] * k, 1.1], [0, k, 0]); } s.tinte('#f6f5f0').cuadro([-5.2, -0.8, -0.3], [-5.2, 0.8, -0.3], [-5.2, 1.3, 1.1], [-5.2, -1.3, 1.1], [-1, 0, 0]); s.tinte('#c79a63').tapa([[[-5.2, -1.3], [1, -1.5], [4, -0.9], [5.8, 0], [4, 0.9], [1, 1.5], [-5.2, 1.3]]], 1.1); o.caja(-2.4, -0.8, 1.8, 0.8, 1.1, 1.75, '#f6f5f0', '#e4e6e6'); o.caja(-2.2, -0.83, 1.5, 0.83, 1.3, 1.55, '#2f4a5c'); s.tinte('#c9ced0').barra([0.8, 0, 1.1], [0.8, 0, 14], 0.16); s.barra([0.8, 0, 2.6], [-4.4, 0, 2.7], 0.14); s.tinte('#1f5fa8').barra([0.5, 0, 2.95], [-4.2, 0, 3], 0.42); for (const x of [-5, 5.6]) s.tinte('#9aa2a6').barra([0.8, 0, 13.8], [x, 0, 1.2], 0.05); }

  /** La dársena de los veleros: pantalanes, palmeras y el mirador blanco. */
  marina(f, si) {
    const l = []; if (si) {
      for (const [x, y, r, L] of [[3290, -600, -1.72, 90], [3350, -585, -1.66, 100], [3410, -580, -1.62, 70], [3530, -600, -1.6, 110], [3590, -600, -1.6, 100], [3330, -960, 0.95, 90], [3390, -1020, 0.95, 90], [3470, -1060, 0.95, 80], [3600, -945, 2.5, 80], [3655, -880, 2.5, 80]]) { const o = orto(f, x, y, r); if (![0.1, 0.5, 1].every((k) => this.mar(...o.en(L * k, 0)))) continue; o.caja(0, -1.1, L, 1.1, 0, 0.55, '#b9a583', '#cbb894'); for (let u = 8; u < L - 4; u += 5.4) for (const k of [-1, 1]) { const q = o.en(u, k * 8.2); if (this.mar(...q) && azar(u + x) < 0.9) l.push([...q, r + (k * Math.PI) / 2, 0.85 + azar(u * 3 + k) * 0.5]); } for (let u = 6; u < L; u += 22) tubo(f.tinte('#d9dcdc'), ...o.en(u, 0), 0.16, 0.5, 2.6, 6); }
      const o = orto(f, 3560, -512, -0.05); for (const [a, b, h, d] of [[-34, 30, 5, 0], [-26, 40, 10.5, 5], [-38, 26, 16, -2], [-24, 36, 21.5, 3]]) { o.caja(a, -13 + d * 0.3, b, 13 + d * 0.3, h, h + 1.4, '#fbfbf8', '#f2f1ec'); } for (const z of [0.2, 6.4, 11.9, 17.4]) o.caja(-16, -8, 16, 8, z, z + (z < 1 ? 4.8 : 4.1), '#5b8796'); // losas blancas en vuelo
      for (let i = 0; i < 26; i++) { const a = i / 26; this.plantados.palmera.push([3345 + a * 300, -494 - a * 14 + (i % 2) * 7 > -478 ? -486 : -494 - a * 8, 8 + azar(i) * 3]); }
    } this.pon(this.veleros, l, (q) => [q[0], q[1], 0.1, q[2], q[3]]);
  }

  /** La ZAL: parcelas verdes, naves con sus muelles de carga, rotondas, oficinas y aparcamiento. */
  zal(s, f) {
    s.tinte('#86a552').tapa([ZAL], 0.1); const borde = ZAL.map((p) => [2810 + (p[0] - 2810) * 0.985, -3130 + (p[1] + 3130) * 0.985]); s.tinte('#9dbb62').tapa([borde], 0.12);
    const eje1 = [[3070, -2810], [2960, -2800], [2800, -2800], [2620, -2800]], eje2 = [[2800, -2640], [2800, -2800], [2806, -3100], [2790, -3400], [2776, -3620]], eje3 = [[2560, -3180], [2806, -3180], [3060, -3180]], eje4 = [[2580, -3480], [2788, -3480], [2990, -3480]];
    for (const p of [eje1, eje2, eje3, eje4]) this.vial(s, p, 6.5); for (const [x, y] of [[2800, -2800], [2806, -3180], [2788, -3480]]) { corona(s.tinte('#56595c'), x, y, 0, 24, 0.27, 36); pila(s.tinte('#d8d2c4'), x, y, 13, 0.2, 0.5, 36); pila(s.tinte('#7fa04c'), x, y, 12, 0.5, 0.62, 36); for (let i = 0; i < 6; i++) this.plantados[i % 2 ? 'palmera' : 'naranjo'].push([x + Math.cos(i * 1.05) * 7, y + Math.sin(i * 1.05) * 7, i % 2 ? 9 : 4.6]); }
    const naves = [[2682, -2712, 120, 62, 'a'], [2930, -2702, 150, 74, 'b'], [2684, -2912, 150, 80, 'c'], [2940, -2912, 170, 84, 'a'], [2684, -3074, 150, 84, 'b'], [2946, -3070, 180, 86, 'c'], [2684, -3290, 150, 84, 'a'], [2926, -3290, 150, 84, 'b'], [2676, -3394, 130, 60, 'c'], [2910, -3392, 140, 60, 'a'], [2682, -3566, 130, 74, 'b'], [2896, -3574, 140, 80, 'c']];
    for (const [x, y, a, b, k] of naves) { const arriba = y > -2850 ? y > -2800 ? 1 : -1 : [-2912, -3290, -3566, -3574].includes(y) ? -1 : 1, o = orto(f, x, y, arriba > 0 ? 0 : Math.PI), g = orto(s, x, y, arriba > 0 ? 0 : Math.PI), H = 13, c = { a: ['#e9ecec', '#2b6ca3'], b: ['#dfe3e0', '#4c8a55'], c: ['#ece7da', '#c8642b'] }[k];
      s.tinte('#7b7e80').tapa([[g.en(-a / 2 - 6, -b / 2 - 26), g.en(a / 2 + 6, -b / 2 - 26), g.en(a / 2 + 6, b / 2 + 4), g.en(-a / 2 - 6, b / 2 + 4)]], 0.2); o.caja(-a / 2, -b / 2, a / 2, b / 2, 0, H, c[0], '#c3c9cb'); o.caja(-a / 2 - 0.2, -b / 2 - 0.2, a / 2 + 0.2, b / 2 + 0.2, H - 2.6, H - 0.8, c[1]); o.caja(-a / 2 - 0.3, -b / 2 - 0.3, a / 2 + 0.3, b / 2 + 0.3, H, H + 0.7, '#f3f3ef', '#c3c9cb');
      for (let u = -a / 2 + 6; u < a / 2 - 6; u += 8.4) { o.caja(u, -b / 2 - 0.8, u + 4.2, -b / 2, 0.9, 5.6, '#2f3437', '#4a5358'); o.caja(u + 0.5, -b / 2 - 0.9, u + 3.7, -b / 2 - 0.78, 1, 5, '#aab2b6'); if (azar(u + x + y) < 0.55) this.parados.push([...o.en(u + 2.1, -b / 2 - 10.5), (arriba > 0 ? 0 : Math.PI) - Math.PI / 2]); }
      for (let u = -a / 2 + 10; u < a / 2 - 8; u += 15) for (const v of [-b / 4, b / 4]) o.caja(u, v - 1.4, u + 8, v + 1.4, H + 0.7, H + 1.2, '#dff0f2', '#b9dbe2'); for (let v = -b / 2 + 8; v < b / 2 - 4; v += 9) for (let u = -a / 2 + 4; u < -4; u += 9) if (k !== 'c') o.caja(u, v, u + 7.6, v + 3.4, H + 0.9, H + 1.3, '#26405f', '#1d3f73'); }
    const o = orto(f, 2984, -2622, 0); o.caja(-26, -12, 26, 12, 0, 22, '#e9eeee', '#b9c2c4'); for (let z = 1.4; z < 21; z += 3.4) o.caja(-26.15, -12.15, 26.15, 12.15, z, z + 2.1, '#4f7f92'); o.caja(-9, -15, 9, -12, 0, 5, '#33424a', '#f3f3ef'); // oficinas
    for (let i = 0; i < 300; i++) { const e = i % 5, n = ZAL.length, a = ZAL[e % n], b = ZAL[(e + 1) % n], u = (i + 0.5) / 300 * 5 % 1, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u, q = [2810 + (x - 2810) * 0.955, -3130 + (y + 3130) * 0.975]; if (Math.abs(q[1] + 2808) > 12 || q[0] < 2900) this.plantados[i % 3 ? 'pino' : 'naranjo'].push([...q, i % 3 ? 6.5 + azar(i) * 2.5 : 4.4]); }
    for (const p of [eje2, eje3]) { const c = new Camino(curva(p, 20)); for (let d = 34; d < c.largo - 8; d += 22) { const z = c.en(d); if ([[2800, -2800], [2806, -3180], [2788, -3480]].some((r) => Math.hypot(z[0] - r[0], z[1] - r[1]) < 34)) continue; for (const k of [-1, 1]) this.plantados.palmera.push([z[0] - Math.sin(z[2]) * 10.5 * k, z[1] + Math.cos(z[2]) * 10.5 * k, 8 + azar(d + k) * 2]); } }
  }

  /** Lo que está en obras: grúas amarillas, montones y vallas. */
  obras(s, f, id) {
    const T = TERMINALES.find((t) => t.de === id), e = T && eje(T), c = id === 'zal' ? [[2700, -2900], [2900, -3300], [2860, -2750]] : id === 'marina' ? [[3560, -512]] : id === 'dique' ? [[3500, -503], [3392, -1092]] : id === 'hidro' ? [[5540, -2000]] : e ? [e.en(e.L * 0.25, 60), e.en(e.L * 0.55, 90), e.en(e.L * 0.8, 40)] : [[3640, -2400]];
    c.forEach(([x, y], i) => { const H = 44 + i * 6, a = i * 1.9 + 0.5, C = '#e0a11b'; for (const [p, q] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) f.tinte(C).barra([x + p, y + q, 0], [x + p, y + q, H], 0.3); for (let z = 0; z < H - 3; z += 4) { f.barra([x - 1, y - 1, z], [x + 1, y - 1, z + 4], 0.16); f.barra([x + 1, y + 1, z], [x - 1, y + 1, z + 4], 0.16); } f.barra([x - Math.cos(a) * 14, y - Math.sin(a) * 14, H + 1], [x + Math.cos(a) * 42, y + Math.sin(a) * 42, H + 1], 1.2, 1.5); f.barra([x, y, H], [x, y, H + 8], 0.7); f.tinte('#55585b').barra([x, y, H + 8], [x + Math.cos(a) * 36, y + Math.sin(a) * 36, H + 1.5], 0.16); f.tinte('#8a8b86').barra([x - Math.cos(a) * 12, y - Math.sin(a) * 12, H], [x - Math.cos(a) * 14, y - Math.sin(a) * 14, H], 3, 3); for (let k = 0; k < 5; k++) { const r = 4 + azar(k + i) * 4, X = x + 14 + k * 9 * Math.cos(k), Y = y - 12 - k * 5; tubo(f.tinte(k % 2 ? '#b59c6c' : '#9a8a6a'), X, Y, r, 0, r * 0.6, 14, 0.3); } });
  }

  /** El recorrido de un camión: entra, llega al costado del barco y vuelve. */
  vuelta({ de, p }) {
    const T = TERMINALES.find((t) => t.de === de), ida = curva(p, 16), l = [...ida]; if (T) { const e = eje(T), a = ida.at(-1), u0 = Math.max(20, Math.min(e.L - 20, [...Array(20)].map((_, i) => (e.L * i) / 19).sort((x, y) => Math.hypot(e.en(x, 37)[0] - a[0], e.en(x, 37)[1] - a[1]) - Math.hypot(e.en(y, 37)[0] - a[0], e.en(y, 37)[1] - a[1]))[0])), u1 = u0 < e.L / 2 ? e.L - 30 : 30; for (let i = 0; i <= 12; i++) { const q = e.en(u0 + ((u1 - u0) * i) / 12, 37.3); if (this.pisa(...q)) l.push(q); } } else if (de === 'zal') l.push([2960, -2800], [2830, -2800]); return new Camino(curva(l, 16));
  }

  /** Nave con arcos y hastiales en zigzag, como los tinglados de 1910. */
  tinglado(s, { x, y, r, l, a }) {
    const o = orto(s, x, y, r), H = l / 2, W = a / 2, P = (u, v, z) => [...o.en(u, v), z], c = Math.cos(r), q = Math.sin(r);
    for (const v of [-W, W]) for (let u = -H; u < H - 1; u += 10) { o.caja(u - 0.5, v - 0.5, u + 0.5, v + 0.5, 0, 6.4, '#efe0bf'); o.caja(u + 0.5, v - 0.3, u + 9.5, v + 0.3, 4.6, 6.4, '#e9d5ab'); o.caja(u + 0.5, v - 0.35, u + 9.5, v + 0.35, 5.6, 6, '#d9822b'); if (Math.round(u / 10) % 3 === 0) o.caja(u + 0.6, v - 0.15, u + 9.4, v + 0.15, 0, 4.6, '#7a5236'); }
    for (const w of [-1, 1]) s.tinte('#b9643f').cuadro(P(-H - 1, w * (W + 1.2), 6.2), P(H + 1, w * (W + 1.2), 6.2), P(H + 1, 0, 11), P(-H - 1, 0, 11), [q * -w * 0.4, c * w * 0.4, 0.9]);
    for (const e of [-1, 1]) { const u = e * H; s.tinte('#f3e6c8').cuadro(P(u, -W, 0), P(u, W, 0), P(u, W, 6.4), P(u, -W, 6.4), [c * e, q * e, 0]); s.cuadro(P(u, -W, 6.4), P(u, W, 6.4), P(u, 2.2, 12.6), P(u, -2.2, 12.6), [c * e, q * e, 0]); o.caja(u + e * 0.1 - 0.15, -3, u + e * 0.1 + 0.15, 3, 8, 10.6, '#1f5fa8'); o.caja(u + e * 0.1 - 0.12, -4, u + e * 0.1 + 0.12, 4, 0, 5, '#6b4a33'); }
  }

  grua(s, o, u, v, lado, giro) { // de pórtico, de las de gancho
    const P = (a, b, z) => [...o.en(a, b), z], c = '#4c6a5c'; for (const a of [-2.6, 2.6]) for (const b of [-2.4, 2.4]) s.tinte(c).barra(P(u + a, v + b, 0.7), P(u + a * 0.8, v + b * 0.8, 9), 0.55); o.caja(u - 2.8, v - 2.6, u + 2.8, v + 2.6, 9, 9.8, c); o.caja(u - 1.7, v - 1.9, u + 1.7, v + 2.1, 9.8, 13, '#cfc7b2', '#8a3a2a');
    const L = 20, du = Math.sin(giro) * L, dv = -lado * Math.cos(giro) * L, a = P(u, v, 12), b = P(u + du, v + dv, 25); s.tinte('#5f8070').barra(a, b, 0.7, 0.9); s.tinte('#3a4a44').barra(P(u, v, 13), P(u, v, 17), 0.4); s.barra(P(u, v, 17), b, 0.14); s.barra(b, P(u + du, v + dv, 9), 0.12); s.tinte('#8a6a45').barra(P(u + du, v + dv, 7.4), P(u + du, v + dv, 9), 2);
  }

  portico(s, o0, u0, v0, lado, k = 1) { // para contenedores
    const o = { en: (a, b) => o0.en(u0 + a * k, v0 + b * k) }, u = 0, v = 0, P = (a, b, z) => [...o.en(a, v + lado * b), 0.3 + z * k], c = '#1f5fa8', B = (a, b, g, h = g, t = c) => s.tinte(t).barra(P(...a), P(...b), g * k, h * k);
    for (const a of [u - 8, u + 8]) { for (const b of [-3, 15]) B([a, b, 0.7], [a, b, 32], 1.2); B([a, -3, 12], [a, 15, 12], 1); B([a, -3, 31], [a, 15, 13], 0.6); B([a, -3, 32], [a, 15, 32], 1.1); }
    for (const b of [-3, 15]) { B([u - 8, b, 12], [u + 8, b, 12], 1); B([u - 8, b, 32], [u + 8, b, 32], 1.1); } for (const a of [u - 2.5, u + 2.5]) B([a, -36, 32.5], [a, 26, 32.5], 0.9, 1.6); for (let b = -34; b < 26; b += 6) B([u - 2.5, b, 32.5], [u + 2.5, b, 32.5], 0.4);
    B([u, 2, 33], [u, 2, 45], 1); B([u, 2, 45], [u, -30, 33], 0.35, 0.35, '#e9e6de'); B([u, 2, 45], [u, 24, 33], 0.35, 0.35, '#e9e6de'); B([u, 14, 35], [u, 20, 35], 6, 4, '#f0ede4'); B([u, -14, 31], [u, -14, 20], 0.2, 0.2, '#333'); B([u - 6, -14, 19], [u + 6, -14, 19], 2.4, 2.6, '#b9762a');
  }

  mover(t, distancia) {
    const M = this.M4 ??= new THREE.Matrix4(), q = this.q ??= new THREE.Quaternion(), v = this.v ??= new THREE.Vector3(), e = this.e ??= new THREE.Vector3(), Y = this.Y ??= new THREE.Vector3(0, 1, 0), n = { mercante: 0, portacontenedores: 0 };
    for (const i of this.b) {
      const a = ATRAQUES[i], c = this.rutas[i], T = (t + 95 + i * 67) % CICLO, k = i > 5 ? 'portacontenedores' : 'mercante', S = (x) => x * x * (3 - 2 * x); let d, r;
      const gira = (p, w, f) => p + Math.atan2(Math.sin(w - p), Math.cos(w - p)) * f, proa = (z) => c.en(z)[2], alinea = Math.cos(a.r - proa(c.largo - 60)) > 0 ? a.r : a.r + Math.PI;
      if (T < 80) { const f = 1 - (1 - T / 80) ** 1.8; d = c.largo * f; r = gira(proa(d), alinea, S(Math.max(0, (T - 66) / 14))); } // llega y se arrima
      else if (T < 170) { d = c.largo; r = alinea; } else if (T < 182) { d = c.largo; r = gira(alinea, proa(c.largo - 80) + Math.PI, S((T - 170) / 12) * 0.35); } // carga y descarga
      else { const f = ((T - 182) / 78) ** 1.7; d = c.largo * (1 - f); const fin = proa(Math.min(c.largo - 80, d)) + Math.PI, de = gira(alinea, proa(c.largo - 80) + Math.PI, 0.35); r = gira(de, fin, S(Math.min(1, (T - 182) / 26))); }
      const [x, y] = c.en(d); M.compose(v.set(x, 0.4 + Math.sin(t * 0.7 + i) * 0.12, -y), q.setFromAxisAngle(Y, r), e.setScalar(a.k)); this.m[k].setMatrixAt(n[k]++, M);
    }
    for (const [k, m] of Object.entries(this.m)) { m.count = n[k]; m.instanceMatrix.needsUpdate = true; }
    // camiones por los viales: los que salen de la garita y los que vuelven a ella
    const m = this.moderno ? this.tractor : this.camion, otro = this.moderno ? this.camion : this.tractor, V = this.vueltas ?? [], tope = m.instanceMatrix.count, tam = Math.min(1.9, 1 + distancia / 1500); let k = 0; otro.count = 0;
    if (distancia < 3200) {
      for (let i = 0; i < (this.nCamiones ?? 0) && k < tope; i++) { const c = V[(i * 7 + (i >> 2)) % V.length], L = (c.largo - 44) * 2, d = (t * 10.5 + azar(i * 3.3) * L) % L, vuelve = d > L / 2, z = 44 + (vuelve ? L - d : d), [x, y, g0] = c.en(z), [, , g1] = c.en(Math.min(c.largo, z + 6)), g = g0 + Math.atan2(Math.sin(g1 - g0), Math.cos(g1 - g0)) * 0.5, r = vuelve ? g + Math.PI : g; M.compose(v.set(x + Math.sin(r) * 3.4, 0.3 + this.alto(x, y), -(y - Math.cos(r) * 3.4)), q.setFromAxisAngle(Y, r), e.setScalar(tam)); m.setMatrixAt(k, M); m.setColorAt(k++, CAJAS[i % CAJAS.length]); }
      for (const [x, y, r] of (this.parados ?? []).slice(0, tope - k)) { M.compose(v.set(x, 0.24, -y), q.setFromAxisAngle(Y, r), e.setScalar(1)); m.setMatrixAt(k, M); m.setColorAt(k++, CAJAS[Math.floor(azar(x + y) * CAJAS.length)]); }
    }
    m.count = k; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }
}
