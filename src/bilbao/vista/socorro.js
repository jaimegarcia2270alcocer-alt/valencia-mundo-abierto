// Bomberos, médicos y guardias por la calle, con lo que se usaba en cada época. El fuego, el humo y las señales los pone Sirenas, compartido con las otras ciudades.
import * as THREE from 'three';
import { Piezas } from '../../vista/geometria.js';
import { Sirenas } from '../../vista/sirenas.js';
import { anyo } from '../simulacion/economia.js';
import { camino, medio, MEDIOS, red } from '../simulacion/urgencias.js';
import { FONDO } from '../simulacion/plano.js';
import { ALTO } from './modelos.js';
import { Taller } from './taller.js';

const ROJO = '#a32c20', LATON = '#c9a24a', NEGRO = '#1f2124';
function hombre(t, u, v, ropa = '#2f3b4a', gorro = LATON) { t.tubo('#2a2c30', u, v, .2, .25, 0, .8, 6); t.tubo(ropa, u, v, .28, .2, .8, 1.42, 6); t.tubo('#c9a07c', u, v, .14, .13, 1.42, 1.68, 6); t.tubo(gorro, u, v, .22, .1, 1.64, 1.84, 6); }
function rueda(t, u, v, r, c = NEGRO) { for (let i = 0; i < 10; i++) { const a = i * .628, b = a + .628, q = (w) => [u, v + Math.cos(w) * r, r + Math.sin(w) * r]; t.barra(c, q(a), q(b), .12); if (i % 2) t.barra(c, [u, v, r], q(a), .07); } }
/** Caballo visto de lado y de frente: cuerpo, cuello, cabeza y cola. Mira hacia +v. */
function caballo(t, u, v, c = '#6a4630') { t.caja(u - .33, v - 1, u + .33, v + .85, .95, 1.62, 'liso', c); t.barra(c, [u, v + .8, 1.45], [u, v + 1.35, 2.15], .34, .42); t.barra(c, [u, v + 1.25, 2.15], [u, v + 1.85, 1.9], .22, .26); t.barra('#2c2018', [u, v + .6, 1.75], [u, v + 1.2, 2.35], .1, .2); t.barra('#2c2018', [u, v - 1, 1.5], [u, v - 1.3, .8], .12); for (const a of [-.22, .22]) for (const b of [-.85, .7]) t.barra(c, [u + a, v + b, 0], [u + a, v + b, 1], .15); }
const cruz = (t, u, v, h, e = 1) => { const s = Math.sign(u); t.caja(u - .02, v - .3 * e, u + .02, v + .3 * e, h - .1 * e, h + .1 * e, 'liso', ROJO); t.caja(u - .02, v - .1 * e, u + .02, v + .1 * e, h - .3 * e, h + .3 * e, 'liso', ROJO); void s; };
const MODELO = {
  fuego0(t) { t.caja(-.75, -1.3, .75, 1, .75, 1.35, 'liso', ROJO); t.tubo(LATON, 0, -.1, .3, .3, 1.35, 1.95, 10); for (const s of [-1, 1]) { rueda(t, s * .9, -.15, .62); t.barra('#8a6a48', [s * .55, -1.5, 2], [s * .55, 1.3, 2], .09); } t.barra('#4a3524', [0, 1, .95], [0, 3.4, 1], .1); t.barra('#8a6a48', [-1, 3.4, 1], [1, 3.4, 1], .09); for (const [u, v] of [[-.75, 3], [.75, 3], [-.8, -2.1], [.8, -2.1]]) hombre(t, u, v); },
  fuego1(t) { t.caja(-.8, -2.6, .8, 1.2, .9, 1.25, 'liso', ROJO); t.tubo(LATON, 0, -1.6, .55, .5, 1.25, 2.7, 12); t.tubo(NEGRO, 0, -1.6, .2, .28, 2.7, 3.5, 8); t.caja(-.7, -.7, .7, .1, 1.25, 1.75, 'liso', NEGRO, { cTecho: LATON }); t.caja(-.75, .4, .75, 1.1, 1.25, 1.95, 'liso', ROJO, { cTecho: '#4a2c1e' }); for (const s of [-1, 1]) { rueda(t, s * .95, -1.8, .7, ROJO); rueda(t, s * .95, .7, .5, ROJO); hombre(t, s * .55, -2.9); } hombreSentado(t, 0, .8); t.barra('#4a3524', [0, 1.2, .9], [0, 4, .95], .1); for (const s of [-.6, .6]) caballo(t, s, 2.9, s < 0 ? '#6a4630' : '#4f3a2c'); },
  fuego2(t) { t.caja(-.9, -2.9, .9, 2.4, .7, 1.15, 'liso', ROJO); t.caja(-.55, 1.1, .55, 2.5, 1.15, 1.8, 'liso', ROJO); t.caja(-.5, 2.5, .5, 2.56, .8, 1.75, 'liso', LATON); t.caja(-.8, -.2, .8, .9, 1.15, 1.75, 'liso', '#4a2c1e'); t.caja(-.75, -2.8, .75, -.4, 1.15, 1.7, 'liso', ROJO); for (const s of [-.45, .45]) t.barra('#b98a4a', [s, -3.3, 2.05], [s, 1.3, 2.25], .09); for (let i = 0; i < 9; i++) t.barra('#b98a4a', [-.45, -3 + i * .5, 2.07 + i * .022], [.45, -3 + i * .5, 2.07 + i * .022], .06); for (const s of [-1, 1]) { rueda(t, s * .88, 1.7, .46); rueda(t, s * .88, -2, .46); hombre4(t, s * .7, -1.4); hombre4(t, s * .7, -2.3); t.tubo(LATON, s * .45, 2.6, .14, .14, 1.35, 1.6, 8); } },
  fuego3(t) { t.caja(-1.15, -3.8, 1.15, 1.9, .7, 2.3, 'liso', '#b92a1e', { cTecho: '#8d2218' }); t.caja(-1.15, 1.9, 1.15, 3.8, .7, 2.6, 'liso', '#b92a1e'); t.caja(-1.05, 3.8, 1.05, 3.84, 1.6, 2.4, 'liso', '#31424c'); for (const s of [-1, 1]) { t.caja(s * 1.16 - .02, 2.3, s * 1.16 + .02, 3.4, 1.6, 2.4, 'liso', '#31424c'); rueda(t, s * 1.05, 2.6, .5); rueda(t, s * 1.05, -2.4, .5); } for (const s of [-.4, .4]) t.barra('#c8ccce', [s, -4.3, 2.75], [s, 3.2, 2.85], .1); for (let i = 0; i < 14; i++) t.barra('#c8ccce', [-.4, -4 + i * .5, 2.76], [.4, -4 + i * .5, 2.76], .06); },
  salud0(t) { for (const s of [-1, 1]) { t.barra('#8a6a48', [s * .36, -1.9, .95], [s * .36, 1.9, .95], .08); hombre(t, s * .01, s * 1.7, '#e6e0d0', '#2a2826'); } t.caja(-.36, -1.1, .36, 1.1, .85, 1, 'liso', '#e9e4d6'); for (const v of [-1, 0, 1]) { t.barra('#8a6a48', [-.36, v, 1], [-.36, v, 1.55], .05); t.barra('#8a6a48', [.36, v, 1], [.36, v, 1.55], .05); } t.caja(-.42, -1.15, .42, 1.15, 1.55, 1.68, 'liso', '#f0ece0'); cruz(t, .44, 0, 1.3, .6); cruz(t, -.44, 0, 1.3, .6); },
  salud1(t) { t.caja(-.85, -2.5, .85, .5, .75, 2.45, 'liso', '#ece7da', { cTecho: '#4a4f50' }); t.caja(-.7, .5, .7, 1.2, .75, 1.35, 'liso', '#3a3f42'); hombreSentado(t, 0, .8, 1.35); for (const s of [-1, 1]) { rueda(t, s * .95, -1.7, .65); rueda(t, s * .95, .7, .48); cruz(t, s * .87, -1, 1.65); } t.barra('#4a3524', [0, 1.2, .8], [0, 3.8, .95], .1); caballo(t, 0, 2.9, '#7d5a40'); },
  salud2(t) { t.caja(-.85, -2.6, .85, .4, .6, 2.35, 'liso', '#ece7da', { cTecho: '#d8d2c2' }); t.caja(-.8, .4, .8, 1.3, .6, 1.3, 'liso', '#ece7da'); t.caja(-.5, 1.3, .5, 2.5, .6, 1.4, 'liso', '#ece7da'); t.caja(-.45, 2.5, .45, 2.55, .65, 1.35, 'liso', LATON); t.caja(-.8, .35, .8, 1.25, 2.25, 2.35, 'liso', '#d8d2c2'); hombreSentado(t, -.3, .8, 1.1); for (const s of [-1, 1]) { rueda(t, s * .86, -1.8, .42); rueda(t, s * .86, 1.8, .42); cruz(t, s * .87, -1.1, 1.55); } },
  salud3(t) { t.caja(-1, -2.7, 1, 1.2, .5, 2.35, 'liso', '#f2efe6'); t.caja(-.95, 1.2, .95, 2.6, .5, 1.45, 'liso', '#f2efe6'); t.caja(-.9, 1.2, .9, 1.25, 1.5, 2.2, 'liso', '#31424c'); for (const s of [-1, 1]) { rueda(t, s * .92, -1.7, .4); rueda(t, s * .92, 1.7, .4); cruz(t, s * 1.02, -.9, 1.5); } },
  robo0(t) { for (const [u, v] of [[-.5, 0], [.45, -.7]]) { hombre(t, u, v, '#2c3446', '#1f2430'); t.barra('#4a3524', [u + .3, v + .1, 1.2], [u + .36, v + .3, .35], .07); } t.caja(-.86, .1, -.68, .3, .75, 1.15, 'liso', LATON); },
  robo1(t) { t.caja(-.8, -1.9, .8, .7, .5, 1.25, 'liso', NEGRO); t.caja(-.72, -1.4, .72, .5, 1.25, 2, 'liso', '#31424c', { cTecho: NEGRO }); t.caja(-.5, .7, .5, 2, .5, 1.2, 'liso', NEGRO); for (const s of [-1, 1]) { rueda(t, s * .8, -1.3, .4); rueda(t, s * .8, 1.4, .4); t.tubo(LATON, s * .5, 2.05, .13, .13, .95, 1.2, 8); } },
};
MODELO.robo2 = MODELO.robo1;
function hombreSentado(t, u, v, h = 1.95) { t.tubo('#2f3b4a', u, v, .28, .2, h, h + .62, 6); t.tubo('#c9a07c', u, v, .14, .13, h + .62, h + .88, 6); t.tubo(LATON, u, v, .22, .1, h + .84, h + 1.02, 6); }
function hombre4(t, u, v) { hombreSentado(t, u, v, 1.7); }

export class Socorro {
  constructor(ciudad) {
    this.T = ciudad.L.T; this.grupo = new THREE.Group(); this.m = {}; const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    for (const [k, f] of Object.entries(MODELO)) { const C = {}, s = new Piezas(); f(new Taller(C, 0, 0, 0, 0)); for (const q of Object.values(C)) for (const c of ['pos', 'nor', 'uv', 'col']) for (const v of q[c]) s[c].push(v); const m = new THREE.InstancedMesh(s.malla(mat).geometry, mat, 9); m.count = 0; m.frustumCulled = false; m.castShadow = true; this.grupo.add(m); this.m[k] = m; }
    const S = (this.sirenas = new Sirenas((P, k, p) => camino(this.P, k, p))); S.altura = (p) => (p.s.piso ?? p.s.h) + (ALTO[this.P.casas[p.id]?.k] ?? 9) * .8; S.suelo = (p) => p.s.piso ?? p.s.h; S.fondo = (p) => FONDO[p.s.t]; S.sinLuz = () => anyo(this.P) < 1950; this.grupo.add(S.grupo);
    this.caso = { anyo: () => anyo(this.P) }; this.M = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.e = new THREE.Euler(0, 0, 0, 'YXZ'); this.v = new THREE.Vector3(); this.u = new THREE.Vector3(1, 1, 1);
  }
  mover(P, dt, corre, t, alto, lejos) {
    if (this.P !== P) { this.P = P; this.caso = { anyo: () => anyo(this.P) }; } const R = red(P), n = {}, S = this.sirenas; Object.assign(this.caso, { red: R, urgencias: P.ur ?? null });
    const que = Object.fromEntries(['fuego', 'salud', 'robo'].map((k) => [k, MEDIOS[k].indexOf(medio(P, k))])); S.brio = (k) => Math.min(1, .3 + medio(P, k)[2] / 14);
    const pinta = (m, c, s) => {
      const a = R.nodos.get(s > 0 ? c.a : c.b), b = R.nodos.get(s > 0 ? c.b : c.a), f = m.d / c.largo, dx = (b.x - a.x) / c.largo, dy = (b.y - a.y) / c.largo, o = -1.1, x = a.x + (b.x - a.x) * f - dy * o, y = a.y + (b.y - a.y) * f + dx * o, T = this.T, h0 = T.altura(x - dx * 1.6, y - dy * 1.6), h1 = T.altura(x + dx * 1.6, y + dy * 1.6), h = Math.max(T.altura(x, y), (h0 + h1) / 2) + .3, k = `${m.k}${que[m.k]}`, M = this.m[k], i = n[k] ?? 0; if (i >= 9) return null; n[k] = i + 1;
      const r = Math.atan2(dy, dx) - Math.PI / 2; this.e.set(Math.atan2(h1 - h0, 3.2), r, 0); M.setMatrixAt(i, this.M.compose(this.v.set(x, h, -y), this.q.setFromEuler(this.e), this.u)); return { x, y: -y, z: h, g: r };
    };
    S.mover(this.caso, corre ? dt : 0, pinta, 1, t, alto, lejos); for (const k in this.m) { this.m[k].count = n[k] ?? 0; if (n[k]) this.m[k].instanceMatrix.needsUpdate = true; }
  }
}
