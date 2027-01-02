// El aeropuerto: empieza como un aeródromo con hangares y crece por fases hasta parecerse al de Manises.
import * as THREE from 'three';
import { conDetalle, noche } from './detalle.js';
import { Piezas } from './geometria.js';
import { orto } from './trazos.js';
import { AEROPUERTO, faseAeropuerto } from '../simulacion/vias.js';
import { aeropuertoDe } from '../simulacion/sitios.js';

let A = AEROPUERTO, ca = Math.cos(A.r), sa = Math.sin(A.r); // dónde está y hacia dónde mira: lo elige quien juega
const colocar = (a) => { A = a; ca = Math.cos(a.r); sa = Math.sin(a.r); }, G90 = Math.PI / 2, CICLO = 160;
const PUERTAS = [[-25, 2], [35, 2], [135, 3], [185, 3], [235, 3], [285, 3], [335, 4], [385, 4], [435, 4]]; // sitio de cada avión y desde qué fase existe
const MOSTRADOR = 128;
/** Camino de un avión: segundo, a lo largo de la pista, a lo ancho y altura. */
const vuelo = (g) => [[0, -6200, 0, 760], [42, -640, 0, 0], [53, 430, 0, 0], [58, 500, 14, 0], [63, 500, 60, 0], [66, 488, 73, 0], [80, g + 12, 73, 0], [84, g, 84, 0], [88, g, MOSTRADOR, 0], [116, g, MOSTRADOR, 0], [122, g, 86, 0], [124, g - 10, 73, 0], [139, -468, 73, 0], [142, -480, 62, 0], [145, -480, 12, 0], [147, -470, 0, 0], [153, 330, 0, 0], [160, 1900, 0, 210]];

export class Aeropuerto {
  constructor(modelos) {
    this.grupo = new THREE.Group(); this.sello = ''; this.fijo = null; this.fase = 0;
    this.suelo = conDetalle(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 'calle');
    const liso = new THREE.MeshLambertMaterial({ vertexColors: true });
    this.m = {};
    for (const [k, n] of [['reactor', 14], ['avioneta', 6]]) this.m[k] = [[`${k}-cuerpo`, new THREE.MeshLambertMaterial({ map: modelos.pinturas[k], vertexColors: true })], [`${k}-piezas`, liso]].map(([g, mat]) => { const m = new THREE.InstancedMesh(modelos[g], mat, n); m.count = 0; m.frustumCulled = false; m.castShadow = true; this.grupo.add(m); return m; });
    this.balizas = new THREE.MeshBasicMaterial({ vertexColors: true });
  }

  estado(P) {
    const fase = faseAeropuerto(P), obra = !fase && P.enCurso?.id === 'aeropuerto', sitio = aeropuertoDe(P), sello = `${fase}${obra}${sitio.x},${sitio.y},${sitio.r}`; colocar(sitio); if (sello === this.sello) return; this.sello = sello; this.fase = fase;
    for (const k of ['fijo', 'luces']) if (this[k]) { this.grupo.remove(this[k]); this[k].geometry.dispose(); this[k] = null; }
    if (!fase && !obra) return;
    const s = new Piezas(), b = new Piezas(); this.pistas(s, b, fase); if (fase) this.edificios(s, fase);
    this.fijo = s.malla(this.suelo); this.fijo.castShadow = this.fijo.receiveShadow = true; this.grupo.add(this.fijo);
    if (b.pos.length) { this.luces = b.malla(this.balizas); this.grupo.add(this.luces); }
  }

  /** La maqueta para elegir sitio: en el origen y sin girar. */
  molde() { const a = A, s = new Piezas(); colocar({ x: 0, y: 0, r: 0 }); this.pistas(s, new Piezas(), 1); this.edificios(s, 1); colocar(a); return s; }

  pistas(s, b, fase) {
    const o = orto(s, A.x, A.y, A.r), gris = fase ? '#5c5e62' : '#b59a6c', plano = (u0, v0, u1, v1, z, c) => s.tinte(c).tapa([[o.en(u0, v0), o.en(u1, v0), o.en(u1, v1), o.en(u0, v1)]], z), B = '#f2f0e8', Y = '#e8b92e';
    plano(-820, -90, 820, 240, 0.12, '#8f9d58'); plano(-790, -24, 790, 24, 0.24, gris); if (!fase) return;
    plano(-790, -29, 790, -24, 0.2, '#7d7f80'); plano(-790, 24, 790, 29, 0.2, '#7d7f80');
    const delantal = [[-340, 120], [-340, 210], [-340, 315], [-340, 470]][fase - 1];
    plano(-500, 64, 520, 82, 0.24, gris); for (const u of [-480, 0, 500]) plano(u - 10, 24, u + 10, 64, 0.23, gris);
    plano(delantal[0], 82, delantal[1], 165, 0.24, '#8b8c8a'); for (let u = delantal[0]; u < delantal[1]; u += 15) plano(u, 82, u + 0.25, 165, 0.27, '#777876'); // losas de hormigón
    for (let u = -740; u < 740; u += 46) plano(u, -0.8, u + 24, 0.8, 0.3, B); for (const v of [-22, 22]) plano(-785, v - 0.5, 785, v + 0.5, 0.3, B);
    for (const e of [-1, 1]) { for (let v = -18; v <= 18; v += 4.5) plano(e * 766 - 15, v - 1, e * 766 + 15, v + 1, 0.3, B); for (const v of [-9, 9]) plano(e * 560 - 25, v - 3, e * 560 + 25, v + 3, 0.3, B); for (const d of [470, 650]) for (const v of [-11, -14, 11, 14]) plano(e * d - 11, v - 0.8, e * d + 11, v + 0.8, 0.3, B); }
    this.numero(plano, -725, 1, B); this.numero(plano, 725, -1, B);
    plano(-490, 72.7, 510, 73.3, 0.3, Y); for (const u of [-480, 0, 500]) plano(u - 0.3, 10, u + 0.3, 73, 0.3, Y);
    for (const [g, f] of PUERTAS) if (f <= fase) { plano(g - 0.3, 73, g + 0.3, 150, 0.3, Y); plano(g - 5, 147, g + 5, 147.6, 0.3, Y); for (const w of [-18, 18]) plano(g + w - 0.25, 100, g + w + 0.25, 160, 0.3, '#d8463a'); }
    const luz = (u, v, c) => { b.tinte(c); const [x, y] = o.en(u, v); b.barra([x, y, 0.2], [x, y, 0.9], 0.8); };
    for (let u = -780; u <= 780; u += 60) for (const v of [-27, 27]) luz(u, v, '#fff4cf'); for (let v = -22; v <= 22; v += 5.5) { luz(-792, v, '#5fe08a'); luz(792, v, '#ff5a48'); } for (let u = -480; u <= 500; u += 45) for (const v of [62, 84]) if (v < 84 || u < delantal[0] || u > delantal[1]) luz(u, v, '#4f8dff');
    if (fase > 1) for (let i = 1; i < 6; i++) for (const v of [-6, 0, 6]) luz(-792 - i * 24, v, '#ffffff');
    
  }

  /** «12» y «30», como en la pista de verdad. */
  numero(plano, u, e, c) {
    const D = { 1: ['c'], 2: ['s', 'd', 'm', 'i', 'b'], 3: ['s', 'd', 'm', 'c', 'b'], 0: ['s', 'd', 'c', 'i', 'a', 'b'] };
    const t = (v, l) => { const p = (a0, b0, a1, b1) => { const A0 = u + e * a0, A1 = u + e * a1, B0 = -e * (v + b0), B1 = -e * (v + b1); plano(Math.min(A0, A1), Math.min(B0, B1), Math.max(A0, A1), Math.max(B0, B1), 0.31, c); }; const L = { s: [14, 0, 16, 7], m: [7, 0, 9, 7], b: [0, 0, 2, 7], d: [8, 5.4, 16, 7], c: [0, 5.4, 8, 7], a: [8, 0, 16, 1.6], i: [0, 0, 8, 1.6] }; for (const k of l) p(...L[k]); };
    const [x, y] = e > 0 ? [1, 2] : [3, 0]; t(-9, x === 1 ? ['d', 'c'] : D[x]); t(2, D[y]);
  }

  edificios(s, fase) {
    const o = orto(s, A.x, A.y, A.r), P3 = (u, v, z) => [...o.en(u, v), z], C = (u0, v0, u1, v1, z0, z1, c, t) => o.caja(u0, v0, u1, v1, z0, z1, c, t);
    const cuadro = (a, b, c, d, color, n = [0, 0, 1]) => s.tinte(color).cuadro(P3(...a), P3(...b), P3(...c), P3(...d), n);
    const boveda = (u0, u1, v0, v1, z, sube, color) => { const N = 10; for (let i = 0; i < N; i++) { const f = (k) => [v0 + ((v1 - v0) * k) / N, z + Math.sin((k / N) * Math.PI) * sube], [a, za] = f(i), [b, zb] = f(i + 1), n = Math.cos(((i + 0.5) / N) * Math.PI); cuadro([u0, a, za], [u1, a, za], [u1, b, zb], [u0, b, zb], i % 2 ? color : '#a9afad', [sa * n * 0.7, -ca * n * 0.7, 0.7]); for (const u of [u0, u1]) s.tinte('#c9ccc6').cuadro(P3(u, a, z), P3(u, b, z), P3(u, b, zb), P3(u, a, za), [ca * (u === u0 ? -1 : 1), sa * (u === u0 ? -1 : 1), 0]); } };
    const cristal = (u0, u1, v, z0, z1, paso = 5, color = '#3f6a80') => { C(u0, v - 0.25, u1, v, z0, z1, color); for (let u = u0; u <= u1 + 0.01; u += paso) C(u - 0.15, v - 0.45, u + 0.15, v - 0.2, z0, z1, '#d9dcd8'); C(u0, v - 0.45, u1, v - 0.2, (z0 + z1) / 2 - 0.15, (z0 + z1) / 2 + 0.15, '#d9dcd8'); };
    // hangares de los primeros años
    for (const u of [-325, -262]) { C(u, 172, u + 52, 212, 0, 9, '#d8d3c4'); boveda(u, u + 52, 171, 213, 9, 7, '#8f9896'); C(u + 5, 171.6, u + 47, 172, 0, 8, '#5b6b6c'); for (let k = 1; k < 5; k++) C(u + 5 + k * 8.4 - 0.2, 171.4, u + 5 + k * 8.4 + 0.2, 171.8, 0, 8, '#424e4f'); }
    // la terminal pequeña, blanca, con torre y azulejo
    C(-150, 170, -84, 188, 0, 8, '#f0e9d8', '#c9a27c'); C(-150.2, 169.8, -83.8, 188.2, 6.6, 7.4, '#1f5fa8'); C(-124, 168, -110, 184, 8, 17, '#f0e9d8', '#d9cdb4'); C(-126, 166, -108, 186, 17, 21, '#4d7488', '#e4dcc8'); C(-126.3, 165.7, -107.7, 186.3, 20.6, 21.3, '#e08a1e'); s.tinte('#77797a').barra(P3(-117, 176, 21), P3(-117, 176, 30), 0.4);
    for (let u = -147; u < -86; u += 7) if (Math.abs(u + 115) > 8) C(u, 169.7, u + 4.4, 170, 1.2, 5.2, '#3f6170');
    if (A !== AEROPUERTO) { const q = (a, b, c, d, z, t) => s.tinte(t).tapa([[o.en(a, b), o.en(c, b), o.en(c, d), o.en(a, d)]], z); q(-184, 203, -176, 254, 0.27, '#4f5154'); if (fase === 1) q(-184, 203, -150, 211, 0.265, '#4f5154'); q(-180.2, 214, -179.8, 250, 0.3, '#efe9da'); } // la entrada
    if (fase === 1) this.coches(s, o, -150, -80, 200, 214);
    if (fase < 2) return;
    // torre de control de fuste redondo y cabina de cristal
    { const [x, y] = o.en(-190, 192), ro = (r, z0, r1, z1, color) => { const N = 14; for (let i = 0; i < N; i++) { const a = (i / N) * 6.2832, b = ((i + 1) / N) * 6.2832, m = (a + b) / 2; s.tinte(color).cuadro([x + r * Math.cos(a), y + r * Math.sin(a), z0], [x + r * Math.cos(b), y + r * Math.sin(b), z0], [x + r1 * Math.cos(b), y + r1 * Math.sin(b), z1], [x + r1 * Math.cos(a), y + r1 * Math.sin(a), z1], [Math.cos(m), Math.sin(m), 0]); } s.tapa([Array.from({ length: N }, (_, i) => [x + r1 * Math.cos((i / N) * 6.2832), y + r1 * Math.sin((i / N) * 6.2832)])], z1); };
      ro(9, 0, 9, 5, '#d9d4c6'); ro(3.4, 5, 3.1, 34, '#ece7da'); ro(3.1, 34, 7, 38, '#d5cfc0'); ro(7.2, 38, 7.2, 39, '#e08a1e'); ro(6.4, 39, 7.6, 43.5, '#335564'); ro(8, 43.5, 8, 44.4, '#f4f1e8'); s.tinte('#a9acac').barra([x, y, 44], [x, y, 54], 0.5); s.tinte('#d8463a').barra([x, y, 54], [x, y, 55], 0.8); }
    // terminal de los vuelos al extranjero
    C(-60, 168, 100, 194, 0, 11, '#e9e2d0', '#b9b5a8'); cristal(-58, 98, 168, 3.5, 9.6, 6); C(-62, 164, 102, 196, 11, 12, '#f5f2ea', '#cfcbbf'); C(-60, 167.5, 100, 168, 1, 3, '#1f5fa8'); for (let u = -50; u < 96; u += 24) C(u, 176, u + 9, 186, 12, 14.4, '#a4a9a8');
    if (fase > 2) { // la de 1983, con las placas solares en el tejado
      C(100, 166, 315, 200, 0, 14, '#dfd8c7', '#a9a597'); cristal(102, 313, 166, 4, 12.6, 7.5); C(98, 160, 317, 203, 14, 15.2, '#f7f5ef', '#d3d0c6'); C(100, 165.4, 315, 166, 1, 3.6, '#e08a1e');
      for (let v = 170; v < 198; v += 5.6) for (let u = 106; u < 306; u += 12.5) { cuadro([u, v, 15.6], [u + 11, v, 15.6], [u + 11, v + 3.4, 17.6], [u, v + 3.4, 17.6], '#20365c', [sa * 0.5, -ca * 0.5, 0.86]); }
    }
    if (fase > 3) { // la ampliación, con cubierta blanca ondulada
      const N = 28, u0 = 315, u1 = 470, z = (u) => 15 + 3.2 * Math.sin(((u - u0) / 38) * Math.PI); C(u0, 168, u1 - 4, 200, 0, 14, '#cfd6d6', '#b9bdb9'); cristal(u0, u1 - 4, 168, 0.5, 13.6, 5.2, '#4f8296'); cristal(u0, u1 - 4, 200.5, 0.5, 13.6, 5.2, '#4f8296');
      for (let i = 0; i < N; i++) { const a = u0 + ((u1 - u0) * i) / N, b = u0 + ((u1 - u0) * (i + 1)) / N, n = [-(z(b) - z(a)) / (b - a) * ca, -(z(b) - z(a)) / (b - a) * sa, 1]; for (const [h, c] of [[0, '#d8dbd8'], [1.1, '#fbfaf6']]) cuadro([a, 157, z(a) + h], [b, 157, z(b) + h], [b, 208, z(b) + h], [a, 208, z(a) + h], c, h ? n : [0, 0, -1]); for (const v of [157, 208]) cuadro([a, v, z(a)], [b, v, z(b)], [b, v, z(b) + 1.1], [a, v, z(a) + 1.1], '#f0eee8', [sa * (v < 180 ? 1 : -1), -ca * (v < 180 ? 1 : -1), 0]); }
      for (let u = u0 + 8; u < u1; u += 22) s.tinte('#e8e6df').barra(P3(u, 159, 0), P3(u, 166, z(u)), 0.7);
      for (let p = 0; p < 4; p++) { C(330, 212, 440, 238, p * 3.2 + 2.4, p * 3.2 + 3.4, '#d9d5c9', '#9a9b98'); } for (let u = 333; u < 440; u += 15) for (const v of [213, 237]) C(u - 0.4, v - 0.4, u + 0.4, v + 0.4, 0, 13, '#b8b4a8'); // aparcamiento de plantas
    }
    for (const [g, f] of PUERTAS) if (f <= fase && f > 2) { // pasarelas
      const L = (a, b, w, h, c) => s.tinte(c).barra(P3(...a), P3(...b), w, h); L([g - 17, 167, 6.6], [g - 13, 156, 6.2], 3.2, 3, '#e8e6e0'); L([g - 13, 156, 6.2], [g - 4.6, 141.5, 4.9], 3, 2.8, '#c9d0d2'); L([g - 5.4, 143, 4.9], [g - 3.4, 140, 4.8], 4, 3.4, '#8d979b'); L([g - 7, 146, 0.3], [g - 7, 146, 4], 1, 1, '#5a6063'); L([g - 9, 146, 0.8], [g - 5, 146, 0.8], 1.2, 1.4, '#2a2c2e');
    }
    for (const [i, [g, f]] of PUERTAS.entries()) if (f <= fase) this.servicio(s, o, g, i, f);
    // vial, paradas y aparcamiento
    const fin = [0, 110, 320, 325][fase - 1]; s.tinte('#4f5154').tapa([[o.en(-200, 203), o.en(fin + 150, 203), o.en(fin + 150, 211), o.en(-200, 211)]], 0.26); for (let u = -196; u < fin + 146; u += 9) s.tinte('#efe9da').tapa([[o.en(u, 206.8), o.en(u + 4, 206.8), o.en(u + 4, 207.2), o.en(u, 207.2)]], 0.3);
    this.coches(s, o, -150, fin, 214, 238);
  }

  /** Aparcamiento con su sombra de marquesinas. */
  coches(s, o, u0, u1, v0, v1) {
    s.tinte('#5e6062').tapa([[o.en(u0, v0), o.en(u1, v0), o.en(u1, v1), o.en(u0, v1)]], 0.25); const COL = ['#e9e4d6', '#b63a2e', '#5b87a6', '#7f8f62', '#3f4a52', '#c9b48e', '#d8d8d6'];
    for (let v = v0 + 2.6, f = 0; v < v1 - 2; v += f % 2 ? 9.6 : 5.4, f++) for (let u = u0 + 2; u < u1 - 2; u += 2.9) { s.tinte('#e8e4d8').tapa([[o.en(u - 1.45, v - 2.4), o.en(u - 1.33, v - 2.4), o.en(u - 1.33, v + 2.4), o.en(u - 1.45, v + 2.4)]], 0.29); const k = Math.abs(Math.sin(u * 12.98 + v * 78.2) * 43758) % 1; if (k > 0.62) continue; const c = COL[Math.floor(k * 11) % 7]; o.caja(u - 0.85, v - 1.9, u + 0.85, v + 1.9, 0.4, 1, c); o.caja(u - 0.75, v - 1.1, u + 0.75, v + 1, 1, 1.5, '#56646b', c); }
  }

  /** Lo que rodea a un avión: escalera, cisterna y carritos de maletas. */
  servicio(s, o, g, i, f) {
    const C = (a, b, c, d, z0, z1, k, t) => o.caja(a, b, c, d, z0, z1, k, t);
    C(g + 9, 118, g + 11.4, 126, 0.6, 2.8, '#f2f0ea'); C(g + 9, 126, g + 11.4, 128.4, 0.4, 2.4, '#e08a1e', '#4d6470'); for (let k = 0; k < 3 + (i % 2); k++) { C(g - 11, 112 + k * 3.4, g - 9.2, 114.6 + k * 3.4, 0.5, 1.7, ['#8a5a3a', '#3c5a7a', '#7a3b2e', '#6a6f52'][(k + i) % 4]); } C(g - 11, 109, g - 9.2, 111, 0.3, 1.5, '#e8b92e');
    if (f < 3) for (let k = 0; k < 7; k++) C(g - 5.2 - k * 0.75, 139, g - 4.4 - k * 0.75, 141, 0, 3.6 - k * 0.5, '#dcdcd8');
  }

  mover(t, distancia) {
    if (!this.fase) { for (const l of Object.values(this.m)) for (const m of l) m.count = 0; return; }
    this.balizas.color.setScalar(0.55 + 0.9 * noche.value);
    const M = this.M4 ??= new THREE.Matrix4(), q = this.q ??= new THREE.Quaternion(), q2 = this.q2 ??= new THREE.Quaternion(), v = this.v ??= new THREE.Vector3(), e = this.e ??= new THREE.Vector3(), Y = this.Y ??= new THREE.Vector3(0, 1, 0), Z = this.Z ??= new THREE.Vector3(0, 0, 1), n = { reactor: 0, avioneta: 0 };
    const pon = (k, u, w, h, g, cabeceo, tam = 1) => { const i = n[k]++; q.setFromAxisAngle(Y, A.r + g); if (cabeceo) q.multiply(q2.setFromAxisAngle(Z, cabeceo)); M.compose(v.set(A.x + u * ca - w * sa, h + (k === 'reactor' ? 2.3 : 1.7) * tam, -(A.y + u * sa + w * ca)), q, e.setScalar(tam)); for (const m of this.m[k]) if (i < m.instanceMatrix.count) m.setMatrixAt(i, M); };
    const puertas = this.fase === 1 ? [[-60, 1], [-105, 1], [-240, 1]] : PUERTAS.filter((p) => p[1] <= this.fase), vuelan = [1, 2, 3, 4][this.fase - 1], tipo = (i) => (this.fase === 1 || (this.fase === 2 && i > 0) || i === 4 ? 'avioneta' : 'reactor');
    puertas.forEach(([g], i) => {
      if (i >= vuelan) return i % 4 === 3 ? undefined : pon(tipo(i), g, this.fase === 1 ? 118 : MOSTRADOR, 0, G90, 0); // hay puertas libres
      const C = vuelo(g), T = (t + i * 40) % CICLO, en = (s) => { s = Math.max(0, Math.min(CICLO - 0.01, s)); let k = 1; while (C[k][0] < s) k++; const a = C[k - 1], b = C[k], f = (s - a[0]) / (b[0] - a[0]); return [1, 2, 3].map((j) => a[j] + (b[j] - a[j]) * f); };
      const p = en(T), a = en(T - 0.9), b = en(T + 0.9); let giro = Math.atan2(b[1] - a[1], b[0] - a[0]);
      if (T > 87 && T < 121.5) giro = G90; else if (T >= 121.5 && T < 126) giro = G90 + ((T - 121.5) / 4.5) * G90; // sale marcha atrás y gira
      const alto = p[2]; pon(tipo(i), p[0], p[1], alto, giro, alto > 2 ? (T < 50 ? 0.04 : 0.15) : 0, alto > 25 ? Math.min(2.2, 1 + distancia / 2600) : 1);
    });
    for (const [k, l] of Object.entries(this.m)) for (const m of l) { m.count = Math.min(n[k], m.instanceMatrix.count); m.instanceMatrix.needsUpdate = true; }
  }
}
