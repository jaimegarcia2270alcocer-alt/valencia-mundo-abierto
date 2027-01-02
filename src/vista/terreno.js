// Suelo, mar, cauce viejo del Turia y cauce nuevo.
import * as THREE from 'three';
import { conDetalle, conHoyos } from './detalle.js';
import { Piezas } from './geometria.js';
import { ondas } from './texturas.js';
import { enPuerto } from '../simulacion/puerto.js';

export const HONDO = 6;
const pares = (a) => { const r = []; for (let i = 0; i < a.length; i += 2) r.push([a[i], a[i + 1]]); return r; };
const azar = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

/** Vista aérea pintada de lo que no es huerta: tierra de ciudad, playa y muelles. */
function pintar(mapa) {
  const [x0, y0, xn, y1] = mapa.nucleo, x1 = Math.max(xn, mapa.limite[2]), W = Math.round((4096 * (x1 - x0)) / (xn - x0)), k = W / (x1 - x0), H = Math.round((y1 - y0) * k);
  const c = document.createElement('canvas'), g = c.getContext('2d');
  c.width = W; c.height = H;
  const X = (x) => (x - x0) * k, Y = (y) => (y1 - y) * k;
  const mancha = (x, y, r, color, a = 1) => {
    const d = g.createRadialGradient(X(x), Y(y), r * k * 0.72, X(x), Y(y), r * k);
    d.addColorStop(0, color); d.addColorStop(1, color.replace(/[\d.]+\)$/, '0)'));
    g.globalAlpha = a; g.fillStyle = d; g.beginPath(); g.arc(X(x), Y(y), r * k, 0, 7); g.fill(); g.globalAlpha = 1;
  };
  mancha(mapa.casco[0], mapa.casco[1], 125, 'rgba(200,184,150,1)', 0.75);
  // dentro de la muralla: tierra pisada, hierbajos y la huella de lo que hubo
  if (mapa.muralla) {
    const dentro = new Path2D(); mapa.muralla.lienzos.forEach(([, pts], i) => pts.forEach(([x, y], j) => (i || j ? dentro.lineTo(X(x), Y(y)) : dentro.moveTo(X(x), Y(y))))); dentro.closePath();
    g.save(); g.fillStyle = '#a8966e'; g.fill(dentro); g.clip(dentro);
    for (let n = 0; n < 2600; n++) { const x = -1400 + azar(n + 0.4) * 1500, y = 80 + azar(n * 3 + 0.9) * 1580, r = 10 + azar(n * 5) * 34; g.globalAlpha = 0.16 + azar(n * 7) * 0.2; g.fillStyle = ['#8f9a58', '#a8925f', '#cbb98f', '#97a063', '#c2ab7c'][n % 5]; g.beginPath(); g.ellipse(X(x), Y(y), r * k, r * k * 0.6, azar(n) * 3, 0, 7); g.fill(); }
    g.lineWidth = 1.2; g.strokeStyle = '#8d7a56'; for (let n = 0; n < 520; n++) { g.globalAlpha = 0.45; g.save(); g.translate(X(-1380 + azar(n + 0.6) * 1460), Y(110 + azar(n * 3 + 0.2) * 1500)); g.rotate(azar(Math.floor(n / 9)) * 1.57); g.strokeRect(0, 0, 4 + azar(n) * 8, 4 + azar(n * 2) * 6); g.restore(); }
    g.restore(); g.globalAlpha = 1;
  }
  // playa y muelles
  const p = new Path2D();
  for (const pol of mapa.mar) for (const a of pol) { pares(a).forEach(([x, y], i) => (i ? p.lineTo(X(x), Y(y)) : p.moveTo(X(x), Y(y)))); p.closePath(); }
  g.save(); g.beginPath(); g.rect(X(3300), Y(y1), W, (y1 + 440) * k); g.clip(); g.lineWidth = 190 * k; g.strokeStyle = '#e3cf9f'; g.lineJoin = 'round'; g.stroke(p); g.restore();
  // el recinto del puerto por hacer: zahorra y arena ganada al mar, con rodadas y matojos. Lo construido va encima, hecho de geometría
  const sucio = new Path2D(); for (let y = -4856; y < -430; y += 8) for (let x = 3080; x < x1; x += 8) if (enPuerto(x, y)) { let a = x; while (x < x1 && enPuerto(x, y)) x += 8; sucio.rect(X(a), Y(y + 8), (x - a) * k, 8.6 * k); }
  g.save(); g.fillStyle = '#b8a67e'; g.fill(sucio); g.clip(sucio);
  for (let n = 0; n < 5200; n++) { const x = 3080 + azar(n + 0.3) * (x1 - 3080), y = -4860 + azar(n * 3 + 0.8) * 4430, r = 8 + azar(n * 5) * 46; g.globalAlpha = 0.1 + azar(n * 7) * 0.16; g.fillStyle = ['#a8976f', '#c9b98f', '#9c9464', '#bda574', '#d3c49b', '#8f8a5c'][n % 6]; g.beginPath(); g.ellipse(X(x), Y(y), r * k, r * k * 0.5, azar(n) * 3, 0, 7); g.fill(); }
  g.strokeStyle = '#96855f'; g.lineWidth = 1.1; for (let n = 0; n < 130; n++) { const x = 3300 + azar(n + 0.5) * 2400, y = -4600 + azar(n * 3) * 3900, a = azar(Math.floor(n / 4)) * 3.1; g.globalAlpha = 0.35; for (const d of [0, 2.6]) { g.beginPath(); g.moveTo(X(x + d), Y(y)); g.quadraticCurveTo(X(x + Math.cos(a) * 130 + d), Y(y + Math.sin(a) * 90), X(x + Math.cos(a + 0.4) * 260 + d), Y(y + Math.sin(a + 0.4) * 260)); g.stroke(); } }
  g.restore(); g.globalAlpha = 1;
  // el recorte dice dónde manda este dibujo; el resto lo pone la huerta calculada
  const m = document.createElement('canvas'), f = m.getContext('2d'); m.width = W / 2; m.height = H / 2;
  f.fillStyle = '#000'; f.fillRect(0, 0, m.width, m.height); f.filter = 'brightness(0) invert(1)'; f.drawImage(c, 0, 0, m.width, m.height);
  g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#c4b48c'; g.fillRect(0, 0, W, H);
  const pintura = new THREE.CanvasTexture(c), recorte = new THREE.CanvasTexture(m); pintura.colorSpace = THREE.SRGBColorSpace; pintura.anisotropy = 16;
  return { pintura, recorte };
}

/** Lo de fuera de la ciudad, con menos detalle: pinar, dunas, playa y la tierra de los pueblos. */
function pintarFuera(mapa, [x0, y0, x1, y1], W) {
  const k = W / (x1 - x0), H = Math.round((y1 - y0) * k), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = W; c.height = H;
  const X = (x) => (x - x0) * k, Y = (y) => (y1 - y) * k, traza = (pols) => { const p = new Path2D(); for (const pol of pols ?? []) for (const a of pol) { for (let i = 0; i < a.length; i += 2) if (i) p.lineTo(X(a[i]), Y(a[i + 1])); else p.moveTo(X(a[i]), Y(a[i + 1])); p.closePath(); } return p; };
  const playa = traza(mapa.playa), pinar = traza(mapa.pinar); g.lineJoin = 'round';
  g.save(); g.beginPath(); g.rect(0, Y(-9900), W, H); g.clip(); g.strokeStyle = '#a7a56c'; g.lineWidth = 760 * k; g.stroke(playa); g.restore(); // malladas y dunas, hasta el pinar
  g.strokeStyle = '#b9ac7a'; g.lineWidth = 210 * k; g.stroke(playa); g.strokeStyle = '#d9c796'; g.lineWidth = 70 * k; g.stroke(playa);
  g.fillStyle = '#4c5f34'; g.fill(pinar, 'evenodd'); g.save(); g.clip(pinar, 'evenodd');
  const caja = (pols) => pols.reduce((r, [a]) => { for (let i = 0; i < a.length; i += 2) { r[0] = Math.min(r[0], a[i]); r[1] = Math.min(r[1], a[i + 1]); r[2] = Math.max(r[2], a[i]); r[3] = Math.max(r[3], a[i + 1]); } return r; }, [1e9, 1e9, -1e9, -1e9]);
  if (mapa.pinar?.length && y0 < -9000) { const [a, b, d, e] = caja(mapa.pinar); for (let n = 0; n < 9000; n++) { g.globalAlpha = 0.35; g.fillStyle = ['#3b4f2a', '#586b3a', '#66733f', '#8a8353'][n % 4]; g.beginPath(); g.arc(X(a + azar(n + 0.2) * (d - a)), Y(b + azar(n * 3 + 0.7) * (e - b)), (6 + azar(n * 5) * 16) * k, 0, 7); g.fill(); } }
  g.restore(); g.globalAlpha = 1;
  g.fillStyle = '#86a552'; g.fill(traza(mapa.golf), 'evenodd'); if (mapa.golf?.length && y0 < -9000) { g.save(); g.clip(traza(mapa.golf)); for (let n = 0; n < 60; n++) { const [a, b, d, e] = caja(mapa.golf); g.globalAlpha = 0.6; g.fillStyle = n % 5 ? '#97b75c' : '#e0cf9c'; g.beginPath(); g.ellipse(X(a + azar(n + 9) * (d - a)), Y(b + azar(n * 7) * (e - b)), (n % 5 ? 70 : 14) * k, (n % 5 ? 26 : 9) * k, azar(n) * 3, 0, 7); g.fill(); } g.restore(); g.globalAlpha = 1; }
  g.fillStyle = '#e6d5a6'; g.fill(playa);
  for (const [nombre, x, y, , r] of mapa.pueblos ?? []) { const R = r * 1.02 * k, d = g.createRadialGradient(X(x), Y(y), R * 0.7, X(x), Y(y), R), col = nombre === 'El Palmar' ? '176,160,118' : '188,172,138'; d.addColorStop(0, `rgba(${col},.95)`); d.addColorStop(1, `rgba(${col},0)`); g.fillStyle = d; g.beginPath(); g.arc(X(x), Y(y), R, 0, 7); g.fill(); }
  const m = document.createElement('canvas'), f = m.getContext('2d'); m.width = W / 2; m.height = H / 2; f.fillStyle = '#000'; f.fillRect(0, 0, m.width, m.height); f.filter = 'brightness(0) invert(1)'; f.drawImage(c, 0, 0, m.width, m.height);
  g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#b3a673'; g.fillRect(0, 0, W, H);
  const pintura = new THREE.CanvasTexture(c), recorte = new THREE.CanvasTexture(m); pintura.colorSpace = THREE.SRGBColorSpace; pintura.anisotropy = 16; return { pintura, recorte };
}

/** Cinta que sigue una línea suavizada. */
function cinta(puntos, ancho, h, color, piezas = new Piezas(), desvio = 0) {
  const curva = new THREE.CatmullRomCurve3(puntos.map(([x, y]) => new THREE.Vector3(x, y, 0))), P = curva.getPoints(150);
  piezas.tinte(color);
  const lados = P.map((p, i) => {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y), nx = -(b.y - a.y) / l, ny = (b.x - a.x) / l;
    return [[p.x + nx * (desvio - ancho / 2), p.y + ny * (desvio - ancho / 2), h], [p.x + nx * (desvio + ancho / 2), p.y + ny * (desvio + ancho / 2), h]];
  });
  for (let i = 0; i + 1 < lados.length; i++) piezas.cuadro(lados[i][0], lados[i + 1][0], lados[i + 1][1], lados[i][1], [0, 0, 1], [[i, 0], [i + 1, 0], [i + 1, ancho / 30], [i, ancho / 30]]);
  return piezas;
}

export class Terreno {
  constructor(mapa) {
    this.mapa = mapa; this.grupo = new THREE.Group();
    const [x0, y0, , y1] = mapa.nucleo, [, a0, b1, c1] = mapa.limite, x1 = b1, F = 6000; // el suelo llega hasta el borde del mapa: antes faltaba bajo los muelles del este
    const forma = (a) => pares(a).map(([x, y]) => new THREE.Vector2(x, y));
    const hoyos = [...mapa.cauce, ...mapa.nuevo].map((p) => new THREE.Path(forma(p[0])));
    const suelo = new THREE.Shape([[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map((p) => new THREE.Vector2(...p)));
    suelo.holes = hoyos;
    const g = new THREE.ShapeGeometry(suelo), uv = g.attributes.uv, pos = g.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) - x0) / (x1 - x0), (pos.getY(i) - y0) / (y1 - y0));
    g.rotateX(-Math.PI / 2);
    this.poner(g, conHoyos(conDetalle(new THREE.MeshLambertMaterial(), 'huerta', false, pintar(mapa)))).receiveShadow = true;
    // al sur, la Albufera; al norte, l'Horta
    for (const [caja, W] of [[[x0, a0, b1, y0], 2048], [[x0, y1, b1, c1], 1024]]) {
      const [p, q, r, s] = caja, forma2 = [[p, q], [r, q], [r, s], [p, s]].map((v) => new THREE.Vector2(...v)), marco = new THREE.Shape(forma2), lagos = q < -9000 ? mapa.lago ?? [] : [];
      marco.holes = lagos.map((l) => new THREE.Path(forma(l[0]))); const malla = new THREE.ShapeGeometry([marco, ...lagos.flatMap((l) => l.slice(1).map((a) => new THREE.Shape(forma(a))))]), U = malla.attributes.uv, N = malla.attributes.position; // las matas del lago son islas
      for (let i = 0; i < U.count; i++) U.setXY(i, (N.getX(i) - p) / (r - p), (N.getY(i) - q) / (s - q)); malla.rotateX(-Math.PI / 2);
      this.poner(malla, conHoyos(conDetalle(new THREE.MeshLambertMaterial(), 'huerta', false, pintarFuera(mapa, caja, W)))).receiveShadow = true;
    }
    const orillaEn = (y) => { let m = b1; for (const [a] of mapa.mar) for (let i = 0; i < a.length; i += 2) if (Math.abs(a[i + 1] - y) < 60) m = Math.min(m, a[i]); return m; }, sur = orillaEn(a0), norte = orillaEn(c1);
    // horizonte: tierra hacia el interior y mar al este
    const lejos = new Piezas();
    lejos.tinte('#93a359');
    for (const q of [[x0 - F, a0 - F, x0, c1 + F], [x0, c1, norte, c1 + F], [x0, a0 - F, sur, a0]]) lejos.tapa([[[q[0], q[1]], [q[2], q[1]], [q[2], q[3]], [q[0], q[3]]]], -0.5);
    lejos.tinte('#81914c').cuadro([x0, a0, -0.5], [x0, c1, -0.5], [x0, c1, 0], [x0, a0, 0], [-1, 0, 0]);
    this.grupo.add(lejos.malla(conDetalle(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), 'huerta')));
    this.ondas = ondas();
    const agua = (color, rep) => {
      const n = this.ondas.clone(); n.repeat.set(rep, rep); n.needsUpdate = true;
      (this.mapasAgua ??= []).push(n);
      const m = new THREE.MeshStandardMaterial({ color, normalMap: n, normalScale: new THREE.Vector2(0.35, 0.35), roughness: 0.28, metalness: 0.05 });
      m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader // dos olas de distinto tamaño y giradas, que se aplanan con la distancia: así no se ve la baldosa repetida
        .replace('#include <normal_fragment_maps>', 'vec3 mapN = texture2D(normalMap, vNormalMapUv).xyz + texture2D(normalMap, mat2(.8, .6, -.6, .8) * vNormalMapUv * .37 + .3).xyz - 1.; mapN.xy *= normalScale * 1.25 / (1. + length(vViewPosition) * .0016); normal = normalize(tbn * mapN);')
        .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= .9 + .2 * texture2D(normalMap, vNormalMapUv * .031).x;'); };
      return m;
    };
    const plano = (poligonos, h, m, esc) => {
      const s = new Piezas();
      for (const p of poligonos) s.tapa(p.map(pares), h, esc);
      const malla = s.malla(m); malla.receiveShadow = true; this.grupo.add(malla);
      return malla;
    };
    const mar = agua('#2f7f9b', 1);
    plano(mapa.mar, 0.35, mar, 1 / 90);
    plano([[[b1, a0 - F, b1 + F, a0 - F, b1 + F, c1 + F, b1, c1 + F]], [[sur, a0 - F, b1, a0 - F, b1, a0, sur, a0]], [[norte, c1, b1, c1, b1, c1 + F, norte, c1 + F]]], 0.35, mar, 1 / 90);
    this.lago = agua('#5f8f8b', 1); if (mapa.lago) plano(mapa.lago, -0.45, this.lago, 1 / 70); // el color del lago dice cómo está el agua
    // paredes y fondo de los dos cauces
    const muros = new Piezas();
    for (const p of [...mapa.cauce, ...mapa.nuevo]) muros.tinte('#c9b791').paredes([pares(p[0])], -HONDO, 0);
    muros.tinte('#d9caa6');
    this.poner(muros.malla(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })));
    this.tierra = conDetalle(new THREE.MeshLambertMaterial({ color: '#a3a062' }), 'campo');
    plano(mapa.cauce, -HONDO, this.tierra, 1 / 40);
    this.fondoNuevo = plano(mapa.nuevo, -HONDO, new THREE.MeshLambertMaterial({ color: '#b99a6c' }), 1 / 40);
    this.rio = cinta(mapa.eje, 78, -HONDO + 0.8, '#ffffff').malla(agua('#54796a', 3));
    this.rio.material.vertexColors = true;
    this.rioNuevo = plano(mapa.nuevo, -HONDO + 1.5, agua('#5b8a82', 2), 1 / 60);
    const via = cinta(mapa.eje, 27, -HONDO + 0.6, '#4d4e52');
    for (const d of [-6.5, 0, 6.5]) cinta(mapa.eje, d ? 0.7 : 1.6, -HONDO + 0.8, d ? '#e8e4d6' : '#b9b4a6', via, d);
    this.via = this.poner(via.malla(new THREE.MeshLambertMaterial({ vertexColors: true })));
    const jardin = cinta(mapa.eje, 5, -HONDO + 0.4, '#dcc798', new Piezas(), 14);
    cinta(mapa.eje, 3.5, -HONDO + 0.4, '#c98d66', jardin, -22);
    this.jardin = this.poner(jardin.malla(new THREE.MeshLambertMaterial({ vertexColors: true })));
    this.grupo.add(this.rio);
  }

  poner(g, m) { const o = g.isMesh ? g : new THREE.Mesh(g, m); this.grupo.add(o); return o; }

  estado(hechos) {
    const h = (k) => hechos.includes(k);
    this.rio.visible = !h('plansur'); this.rioNuevo.visible = h('plansur');
    this.via.visible = h('via'); this.jardin.visible = h('jardin');
    this.tierra.color.set(h('jardin') ? '#62843f' : h('plansur') ? '#b8a16c' : '#a3a062');
  }

  /** Árboles del cauce: solo cuando es jardín. */
  arboles(hechos, red) {
    if (!hechos.includes('jardin')) return [];
    const curva = new THREE.CatmullRomCurve3(this.mapa.eje.map(([x, y]) => new THREE.Vector3(x, y, 0))), r = [];
    for (let i = 0; i < 1100; i++) {
      const t = azar(i + 0.3), p = curva.getPointAt(t), q = curva.getTangentAt(t), d = (azar(i * 3 + 1) - 0.5) * 122;
      if (Math.abs(d - 14) < 6 || Math.abs(d + 22) < 5) continue;
      if (red && [[0, 0], [5, 0], [-5, 0], [0, 5], [0, -5]].some(([a, b]) => red.base[red.celda(p.x - q.y * d + a, p.y + q.x * d + b)] === 4)) continue; // ahí hay una gran obra
      r.push({ x: p.x - q.y * d, y: p.y + q.x * d, h: -HONDO, e: 6 + azar(i * 7) * 4, k: i % 5 === 0 ? 'palmera' : i % 3 ? 'arbol' : 'pino', g: azar(i) * 6 });
    }
    return r;
  }

  mover(t) { for (const n of this.mapasAgua) n.offset.set(t * 0.006, t * 0.004); }
}
