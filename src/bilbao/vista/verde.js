// El verde: robledales frondosos, setos en los lindes de los prados, helechos y hierba alta cerca de la cámara. Los lindes son los mismos que pinta el suelo.
import * as THREE from 'three';
import { arboles, frondosos, matFronda, matHojas } from '../../vista/arboles.js';
import { azar } from './taller.js';

const fr = (v) => v - Math.floor(v), mez = (a, b, t) => a + (b - a) * t;
const az2 = (x, y) => { x = fr(x * 123.34); y = fr(y * 456.21); const d = x * (x + 45.32) + y * (y + 45.32); return fr((x + d) * (y + d)); };
const ru2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); return mez(mez(az2(i, j), az2(i + 1, j), f), mez(az2(i, j + 1), az2(i + 1, j + 1), f), g); };
/** Lo cerca que está un punto del linde entre dos prados: 0 es el linde. La misma cuenta que hace el suelo al pintarse. */
export function linde(x, y) { const X = x, Z = -y, a = ru2(X * .011, Z * .011), b = ru2(X * .05 + 7, Z * .05 + 7), px = X / 62 + a * .55, py = Z / 62 + b * .55, ix = Math.floor(px), iy = Math.floor(py), fx = px - ix, fy = py - iy; let d1 = 9, d2 = 9; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const rx = Math.abs(i + az2(ix + i, iy + j) - fx), ry = Math.abs(j + az2(ix + i + 31.7, iy + j + 31.7) - fy), q = Math.max(rx, ry) * .6 + Math.hypot(rx, ry) * .4; if (q < d1) { d2 = d1; d1 = q; } else if (q < d2) d2 = q; } return d2 - d1; }

/** Mata de hierba: un manojo de hojas finas. */
function manojo() { const p = [], n = [], c = [], K = new THREE.Color(); for (let i = 0; i < 11; i++) { const a = i * 2.4, r = .1 + azar(i) * .45, x = Math.cos(a) * r, z = Math.sin(a) * r, h = .45 + azar(i * 3) * .55, w = .05, dx = Math.cos(a) * h * .45, dz = Math.sin(a) * h * .45, ux = -Math.sin(a) * w, uz = Math.cos(a) * w; for (const [X, Y, Z, k] of [[x - ux, 0, z - uz, .55], [x + ux, 0, z + uz, .55], [x + dx, h, z + dz, 1.25]]) { p.push(X, Y, Z); n.push(0, 1, 0); K.set('#77853f').multiplyScalar(k); c.push(K.r, K.g, K.b); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return g; }

export class Verde {
  constructor(T) { this.T = T; this.grupo = new THREE.Group(); this.trozos = []; this.juegos = {}; this.pone = 0; }
  juego(fino) { return this.juegos[fino] ??= fino ? { f: frondosos(), m: matFronda() } : { f: arboles(), m: matHojas() }; }
  /** fino: 0 copas sencillas, 1 frondosas, 2 además hierba alta. cerca: puntos que se miran a menudo (ahí van los setos). */
  plantar(ocupa, sueltos, cuanto, fino, cerca) {
    const T = this.T, L = [], S = 17, J = this.juego(fino > 0); this.ocupa = ocupa; this.fino = fino;
    for (let x = T.x0 + 8; x < T.x1; x += S) for (let y = T.y0 + 8; y < T.y1; y += S) {
      const n = x * .37 + y * 1.71, X = x + (azar(n) - .5) * S * 1.2, Y = y + (azar(n * 1.3) - .5) * S * 1.2, h = T.altura(X, Y); if (h < 2.6) continue; const b = .5 + .5 * Math.sin(X * .0061 + 1.3) * Math.cos(Y * .0073) + .28 * Math.sin(X * .021 + Y * .017) + .14 * (h > 30 ? 1 : 0) - (h < 8 ? .2 : 0), p = b > .62 ? .97 : Math.max(.03, (b - .36) * 1.5); if (azar(n * 2.1) > p * cuanto || ocupa(X, Y)) continue;
      L.push([X, Y, h - .3, 6.5 + azar(n * 3.7) * 6 + (b > .7 ? 1.6 : 0), h > 70 && azar(n) < .34 ? 'pino' : 'arbol', n]); if (b > .66 && azar(n * 5) < .6 * cuanto) { const u = X + 7 * azar(n * 7) + 3, w = Y + 8 * azar(n * 9) - 4, z = T.altura(u, w); if (z > 2.6 && !ocupa(u, w)) L.push([u, w, z - .3, 5 + azar(n * 4) * 5, 'arbol', n + 1]); }
    }
    for (const [x, y, h, e] of sueltos) L.push([x, y, h, e, 'arbol', x]); // los de jardín y plaza
    const R = 620, vistos = new Set(); let setos = 0; for (const [cx, cy] of cerca) for (let x = cx - R; x < cx + R; x += 5.5) for (let y = cy - R; y < cy + R; y += 5.5) { const k = `${Math.round(x / 5.5)},${Math.round(y / 5.5)}`; if (setos > 7000 * cuanto || vistos.has(k) || Math.hypot(x - cx, y - cy) > R) continue; vistos.add(k); const h = T.altura(x, y); if (h < 4 || h > 105 || linde(x, y) > .034) continue; const n = x * 1.3 + y * 2.7, X = x + (azar(n) - .5) * 2, Y = y + (azar(n * 3) - .5) * 2; if (azar(n * 7) > .86 || ocupa(X, Y)) continue; L.push([X, Y, h - .5, 2.6 + azar(n * 5) * 2.2, 'naranjo', n]); setos++; }
    for (const { m } of this.trozos) { this.grupo.remove(m); m.dispose(); } this.trozos = []; const C = new Map(), D = fino ? 340 : 480; for (const a of L) { const k = `${a[4]},${Math.floor(a[0] / D)},${Math.floor(a[1] / D)}`; (C.get(k) ?? C.set(k, []).get(k)).push(a); }
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), tinte = new THREE.Color();
    for (const [k, l] of C) { const tipo = k.split(',')[0], m = new THREE.InstancedMesh(J.f[`${tipo}-lejos`], J.m, l.length), baja = tipo === 'naranjo'; let sx = 0, sy = 0; l.sort((a, b) => azar(a[5] * 11) - azar(b[5] * 11)); l.forEach(([x, y, h, e, , n], j) => { sx += x; sy += y; q.setFromAxisAngle(Y, n * 2.4); m.setMatrixAt(j, M.compose(new THREE.Vector3(x, h, -y), q, new THREE.Vector3(e * (baja ? 1.5 : 1), e * (baja ? .72 : .85 + azar(n) * .3), e * (baja ? 1.5 : 1)))); m.setColorAt(j, tinte.setHSL(.2 + azar(n * 3) * .09, fino ? .24 : .2, (fino ? .5 : .42) + azar(n * 5) * .26)); }); m.castShadow = !baja || fino > 1; m.receiveShadow = fino > 1; m.computeBoundingSphere(); this.grupo.add(m); this.trozos.push({ m, tipo, n: l.length, x: sx / l.length, z: -sy / l.length, f: J.f, baja }); }
    this.cuantos = L.length; this.ult = null;
  }
  cerca(c) {
    for (const { m, tipo, x, z, n, f, baja } of this.trozos) { const d = Math.hypot(c.x - x, c.y * .8, c.z - z) + (this.fino ? 0 : 70), g = f[d < (this.fino > 1 ? 420 : 230) ? tipo : `${tipo}-lejos`], lejano = this.fino > 1 ? 1.5 : 1, tope = 620 * lejano; m.count = d > 1900 * lejano && baja ? 0 : Math.ceil(n * (d < tope ? 1 : Math.max(.24, 1 - (d - tope) / (1100 * lejano)))); if (m.geometry !== g) m.geometry = g; }
    this.hierba(c);
  }
  /** Hierba de verdad alrededor de quien mira, solo en Realista. */
  hierba(c) {
    if (this.fino < 2) { if (this.pasto) this.pasto.visible = false; return; } const N = 15000, T = this.T; if (!this.pasto) { const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); this.pasto = new THREE.InstancedMesh(manojo(), mat, N); this.pasto.frustumCulled = false; this.pasto.receiveShadow = true; this.grupo.add(this.pasto); }
    const y0 = Math.max(0, T.altura(c.x, -c.z)), alto = c.y - y0; this.pasto.visible = alto < 190; if (!this.pasto.visible || (this.ult && Math.hypot(this.ult[0] - c.x, this.ult[1] - c.z) < 22) || !this.mira) return; this.ult = [c.x, c.z]; const M = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), K = new THREE.Color(), o = this.mira, R = 95 + alto * .5; let j = 0;
    const paso = Math.max(1.5, R * 2 / Math.sqrt(N * 1.5)); for (let x = Math.floor((o.x - R) / paso) * paso; x < o.x + R && j < N; x += paso) for (let y = Math.floor((-o.z - R) / paso) * paso; y < -o.z + R && j < N; y += paso) { const n = x * 3.1 + y * 7.7, X = x + (azar(n) - .5) * paso * 1.6, W = y + (azar(n * 1.9) - .5) * paso * 1.6; if (Math.hypot(X - o.x, W + o.z) > R || ru2(X * .13, W * .13) < .42) continue; const h = T.altura(X, W); if (h < 3 || this.ocupa(X, W)) continue; const e = .55 + azar(n * 5) * .9; q.setFromAxisAngle(Y, n); this.pasto.setMatrixAt(j, M.compose(new THREE.Vector3(X, h - .06, -W), q, new THREE.Vector3(e * 1.3, e, e * 1.3))); this.pasto.setColorAt(j++, K.setHSL(.17 + azar(n * 2) * .08, .35, .5 + azar(n * 3) * .3)); }
    this.pasto.count = j; this.pasto.instanceMatrix.needsUpdate = true; if (this.pasto.instanceColor) this.pasto.instanceColor.needsUpdate = true;
  }
}
