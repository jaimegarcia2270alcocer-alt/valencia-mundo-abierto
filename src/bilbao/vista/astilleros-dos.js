// Euskalduna y La Naval sobre el terreno. Fechas y sitios en simulacion/astilleros-dos.js.
import * as THREE from 'three';
import { TIPOS } from '../simulacion/barcos.js';
import { DIQUE_E as D, enGradaE, enGradaN, estadoE, estadoN, FECHAS, GRADA_E, GRADA_N } from '../simulacion/astilleros-dos.js';
import { tiene } from '../simulacion/astilleros.js';
import { carola, mastil } from './astilleros.js';
import { materialBarcos } from './barcos/material.js';
import { casco as deFlota } from './barcos/flota-modelos.js';
import { andamio, formas, obraNaval } from './obra-naval.js';
import { Peones } from './peones.js';
import { farol } from './piezas.js';
import { Taller } from './taller.js';
import { HUECO2 } from './terreno.js';

const PI = Math.PI, PZ = '#55595e', LAD = '#9c6049', PIE = '#9b927c', NO = 9e5, cae = (G) => (G.h - .05) / G.l;
/** Una grada de piedra con sus imadas. u: 0 arriba, G.l en el agua. */
function grada(t, F, G, cola = 14) {
  const w = G.w / 2, p = cae(G), z = (u) => G.h - p * u, fin = G.l + cola; for (let i = 0; i < 6; i++) { const a = -3 + ((fin + 3) * i) / 6, b = -3 + ((fin + 3) * (i + 1)) / 6; t.plano('adoquin', '#8a8474', [a, -w, z(a)], [b, -w, z(b)], [b, w, z(b)], [a, w, z(a)]); t.plano('piedra', PIE, [a, -w, -5], [b, -w, -5], [b, -w, z(b)], [a, -w, z(a)]); t.plano('piedra', PIE, [b, w, -5], [a, w, -5], [a, w, z(a)], [b, w, z(b)]); }
  t.plano('piedra', PIE, [-3, w, -2], [-3, -w, -2], [-3, -w, z(-3)], [-3, w, z(-3)]); for (const s of [-1, 1]) t.barra('#5f4a33', [-1, s * w * .5, z(-1) + .22], [fin, s * w * .5, z(fin) + .22], .55, .44); for (let u = 0; u < G.l - 2; u += 3) F.barra('#6b5136', [u, -w + .3, z(u) + .1], [u, w - .3, z(u) + .1], .3, .2);
}
/** Nave de ladrillo con dientes de sierra o a dos aguas. */
function nave(t, F, u0, v0, u1, v1, h, alto, n, c = LAD) { const w = (u1 - u0) / n; for (let i = 0; i < n; i++) { const u = u0 + i * w; t.caja(u, v0, u + w, v1, h - 4, h + alto, 'fabrica', c, { piso: alto / 2 + 2, bah: 3.8, techo: null }); t.tejado(u, v0, u + w, v1, h + alto, w * .26, '#55534f', 'hastial', 'ladrillo', c, .5, 'pizarra'); F.caja(u + w * .3, v1 - .1, u + w * .7, v1 + .2, h, h + alto * .6, 'tablas', '#40524a'); } }

export class Vecinos {
  constructor(escena, ria) { this.e = escena; this.ria = ria; this.L = escena.L; this.grupo = new THREE.Group(); this.mat = materialBarcos(); this.firma = ''; this.peones = new Peones(48); this.grupo.add(...this.peones.m); this.g = [[GRADA_E, enGradaE], [GRADA_N, enGradaN]].map(([G, que]) => ({ G, que, id: null, clave: '' })); this.V = new THREE.Vector3(); this.F = new THREE.Frustum(); this.M = new THREE.Matrix4(); }
  malla() { const m = new THREE.Mesh(undefined, this.mat); m.castShadow = m.receiveShadow = true; m.visible = false; m.rotation.order = 'YXZ'; this.grupo.add(m); return m; }
  alto(x, y, r = 0) { let h = -9; for (let a = -r; a <= r; a += 5) h = Math.max(h, this.L.T.altura(x + a, y)); return h; }
  obras(P) {
    const e = estadoE(P.dia), n = estadoN(P.dia), ca = P.dia >= FECHAS.carola && !tiene(P, 'carola'), f = `${e},${n},${ca}`; if (f === this.firma) return; const nada = !this.firma && !e && !n; this.firma = f; HUECO2.value.set(...(e ? [D.boca, D.y0, D.x1, D.y1] : [NO, NO, NO, NO])); if (nada) return; const C = this.e.ciudad;
    C.poner('euskalduna', (Q, B, x) => { if (e) this.euskalduna(new Taller(Q, 0, 0, 0, 0), new Taller(B, 0, 0, 0, 0), x, e, ca, Q, B); }); C.poner('naval', (Q, B, x) => { if (n) this.naval(new Taller(Q, GRADA_N.x, GRADA_N.y, GRADA_N.r, 0), new Taller(B, GRADA_N.x, GRADA_N.y, GRADA_N.r, 0), x, n); });
    const r = []; if (e === 2) r.push({ a: [904, -1023.6, 2.62], z: [946, -1023.6, 2.62], n: 6, saco: 1, e: .4 }, { a: [874, -1039.4, 2.62], z: [946, -1039.4, 2.62], n: 7, saco: 1, e: .3 }); if (n === 2) { const en = (u, v) => { const G = GRADA_N, c = Math.cos(G.r), s = Math.sin(G.r); return [G.x + u * c - v * s, G.y + u * s + v * c, 3.03]; }; r.push({ a: en(-2, -12.8), z: en(30, -12.8), n: 9, saco: 1, e: .4 }, { a: en(48, 20), z: en(66, 20), n: 5, e: .4 }); } this.peones.poner(r); this.e.plantar?.(); this.e.sombrear = true;
  }
  euskalduna(t, F, x, e, ca, Q, B) {
    const h = 2.6, M = { techo: 'adoquin', cTecho: '#8f8876' }; // muelles del dique: el de fuera, el de dentro y la cabeza
    t.caja(D.boca - 2, D.y0 - 5, D.x1, D.y0, -5, h, 'piedra', PIE, M); t.caja(D.x0, D.y1, D.x1, D.y1 + 5, -5, h, 'piedra', PIE, M); t.caja(D.x1, D.y0 - 5, D.x1 + 11, D.y1 + 5, -5, h, 'piedra', PIE, M); for (const s of [0, 1]) for (let i = 1; i < 3; i++) t.caja(D.x0 + 2, s ? D.y1 - i * .5 : D.y0, D.x1, s ? D.y1 : D.y0 + i * .5, h - 1.1 * i - 1.1, h - 1.1 * i, 'piedra', '#a99f86', { techo: 'liso', cTecho: '#b9ae93' });
    t.caja(D.x0 - 1.4, D.y0, D.x0 + .4, D.y1, -4, h - .3, 'liso', '#7a3f30', { techo: 'tablas', cTecho: '#93754e' }); for (const u of [D.x0 - 1.2, D.x0 + .2]) { F.barra('#3b4043', [u, D.y0, h + .7], [u, D.y1, h + .7], .07); for (let v = D.y0 + .2; v < D.y1; v += 2.1) F.barra('#3b4043', [u, v, h - .3], [u, v, h + .7], .07); }
    t.caja(D.x1 + 2, D.y0 - 3, D.x1 + 9.4, D.y0 + 5, h, h + 5, 'fabrica', '#a8674f', { piso: 5, bah: 3.7, techo: null }); t.tejado(D.x1 + 2, D.y0 - 3, D.x1 + 9.4, D.y0 + 5, h + 5, 2.2, PZ, 'hastial', 'ladrillo', '#a8674f', .4, 'pizarra'); for (let u = D.x0 + 6; u < D.x1; u += 9) for (const v of [D.y0 - .9, D.y1 + .9]) F.tubo('#26292b', u, v, .3, .24, h, h + .65, 7); for (const [u, v] of [[906, D.y1 + 3.6], [938, D.y1 + 3.6], [884, D.y0 - 3.8], [918, D.y0 - 3.8]]) farol(F, x, u, v, h);
    if (ca) carola(new Taller(Q, 930, -1047, PI, 0), new Taller(B, 930, -1047, PI, 0), 0, 0, 3.4); if (e === 3) return;
    const p = 3.1; t.caja(844, -1056, 912, -1042, -1, p, 'piedra', PIE, { techo: 'tierra', cTecho: '#7d705c' }); if (e === 1) { for (let u = 850; u < 910; u += 6) for (const v of [-1055, -1044]) t.barra('#8d6a42', [u, v, p], [u, v, p + 8], .25); for (const v of [-1055, -1044]) t.barra('#8d6a42', [850, v, p + 6], [908, v, p + 6], .2); return; }
    nave(t, F, 866, -1055.4, 910, -1043.4, p, 8.4, 4); t.caja(846, -1055, 862, -1046, p, p + 7.6, 'obrera2', '#c9b48e', { piso: 3.8, bah: 3.2, techo: null }); t.tejado(846, -1055, 862, -1046, p + 7.6, 2.8, PZ, 'cuatro', 'liso', '#c9b48e', .6, 'pizarra'); t.tubo('#8d5a46', 863.9, -1050, 1.5, 1, p, p + 26, 12, 'ladrillo'); x.humo?.push([863.9, -1050, p + 27]);
    const G = GRADA_E, g = new Taller(Q, G.x, G.y, G.r, 0), b = new Taller(B, G.x, G.y, G.r, 0); grada(g, b, G, 10); for (const [u, s] of [[16, 1], [40, 1], [30, -1]]) { const q = g.en(u, s * 10.4, 0); mastil(g, b, u, s * 10.4, Math.max(this.alto(q[0], q[1]), .8), 19, -s); }
  }
  naval(t, F, x, n) {
    const p = 3, G = GRADA_N; if (n === 1) { t.caja(-6, -35, 40, -15, -1, p, 'piedra', PIE, { techo: 'tierra', cTecho: '#7d705c' }); for (let u = -4; u < 39; u += 6) for (const v of [-34, -16]) t.barra('#8d6a42', [u, v, p], [u, v, p + 10], .28); return; }
    t.caja(-7, -36, 41, -9.6, -1, p, 'piedra', PIE, { techo: 'tierra', cTecho: '#7d705c' }); grada(t, F, G, 12); nave(t, F, -5, -34, 39, -16, p, 11, 3, '#a4654c'); t.tubo('#8d5a46', 37, -12.6, 1.8, 1.2, p, p + 33, 12, 'ladrillo'); x.humo?.push(t.en(37, -12.6, p + 34));
    t.caja(43, 19, 73, 37, -1, p, 'piedra', PIE, { techo: 'tierra', cTecho: '#7d705c' }); nave(t, F, 46, 23, 70, 35, p, 7.4, 3); for (const [u, v] of [[-5, -11.6], [20, -11.6], [44.4, 20.6], [71.4, 20.6]]) farol(F, x, u, v, p); for (const [u, s] of [[14, -1], [42, -1], [70, -1], [50, 1], [78, 1]]) { const q = t.en(u, s * 13.4, 0); mastil(t, F, u, s * 13.4, u < 41 && s < 0 ? p : Math.max(this.alto(q[0], q[1]), .8), 29, -s); }
    for (let i = 0; i < 4; i++) t.caja(-4 + i * 8.6, -15.4, 2.4 + i * 8.6, -14.2, p, p + .5 + (i % 2) * .5, 'liso', '#5a4438');
  }
  /** Si alguien está mirando, el barco no cambia de golpe: se espera a que mire a otro lado. */
  mirando(x, y, r) { const c = this.e.camara; if (Math.hypot(c.position.x - x, c.position.y, c.position.z + y) > 700) return false; this.F.setFromProjectionMatrix(this.M.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)); return this.F.intersectsSphere(new THREE.Sphere(this.V.set(x, 8, -y), r)); }
  mover(P, dt, corre) {
    if (this.P !== P) { this.P = P; this.firma = ''; for (const o of this.g) o.id = null; this.tanda = null; } this.obras(P); const c = this.e.camara.position, ver = this.ria.flota.ver; let nuevas = 0;
    for (const o of this.g) { const G = o.G, q = o.que(P.dia), cs = Math.cos(G.r), s = Math.sin(G.r), mx = G.x + G.l * .5 * cs, my = G.y + G.l * .5 * s; if (o.id !== null && o.id !== (q?.id ?? '') && o.casco?.visible && (q || G !== GRADA_E || estadoE(P.dia) !== 3) && this.mirando(mx, my, G.l * .7)) { continue; } o.id = q?.id ?? ''; if (!q) { if (o.casco) o.casco.visible = o.palos.visible = false; continue; }
      const d = Math.hypot(c.x - mx, c.y, c.z + my), fino = d < 250 * ver / 1000 + 40 ? 2 : d < 800 * ver / 1000 ? 1 : 0, av = Math.min(.999, q.av), k = `${q.id},${fino},${Math.floor(av * 30)}`; o.casco ??= this.malla(); o.palos ??= this.malla(); const lejos = d > 2600 * ver / 1000; o.casco.visible = o.palos.visible = !lejos; if (lejos || k === o.clave || nuevas++) continue; o.clave = k;
      const z = q.talla ?? 1, E = formas(q.tipo, q.casa), p = cae(G), u = G.l - (E.L * z) / 2 - 2, h = G.h - p * u + E.T * z + 1.05, X = G.x + u * cs, Y = G.y + u * s; o.casco.geometry = obraNaval(q.tipo, q.casa, av, fino); o.palos.geometry.dispose(); o.palos.geometry = andamio(q.tipo, q.casa, av, fino, (v) => (G.h - p * (u - v * z) - h) / z, (v) => v * p); for (const m of [o.casco, o.palos]) { m.position.set(X, h, -Y); m.scale.setScalar(z); m.rotation.set(0, G.r + PI / 2, 0); } o.casco.rotation.x = Math.atan(p); this.e.sombrear = true; }
    const e = estadoE(P.dia), n = Math.floor(P.dia / 64), x = 925, y = (D.y0 + D.y1) / 2; if (e === 2) { this.barco ??= this.malla(); if (this.tanda !== n && (this.tanda === null || !this.mirando(x, y, 30))) { this.tanda = n; const t = ['vapor', 'goleta', 'pesquero', 'vapor', null][n % 5]; this.tipo = t; if (t) { this.barco.geometry = deFlota(t, ['arriaran', 'costa', 'costa', 'olaveaga'][n % 5], 1, {}); this.barco.rotation.y = PI / 2; } this.e.sombrear = true; } this.barco.visible = !!this.tipo && Math.hypot(c.x - x, c.y, c.z + y) < 1500 * ver / 1000; if (this.tipo) this.barco.position.set(x, this.ria.flota.nivel + TIPOS[this.tipo].T - TIPOS[this.tipo].lastre, -y); } else if (this.barco) this.barco.visible = false;
    this.peones.mover(dt, corre, this.e.camara, ver, .9);
  }
}
