// Suelo, mar, cauce viejo del Turia y cauce nuevo.
import * as THREE from 'three';
import { conDetalle } from './detalle.js';
import { Piezas } from './geometria.js';
import { ondas } from './texturas.js';

export const HONDO = 6;
const pares = (a) => { const r = []; for (let i = 0; i < a.length; i += 2) r.push([a[i], a[i + 1]]); return r; };
const azar = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

/** Vista aérea pintada: mosaico de huerta, tierra de ciudad, playa y muelles. */
function pintar(mapa) {
  const [x0, y0, x1, y1] = mapa.limite, W = 4096, k = W / (x1 - x0), H = Math.round((y1 - y0) * k);
  const c = document.createElement('canvas'), g = c.getContext('2d');
  c.width = W; c.height = H;
  const X = (x) => (x - x0) * k, Y = (y) => (y1 - y) * k;
  g.fillStyle = '#93a359'; g.fillRect(0, 0, W, H);
  // bancales: campos alargados con distinta orientación por partidas
  const verdes = ['#8aa04e', '#a3ae5c', '#7d9646', '#b3a767', '#94a653', '#a99a5f', '#83994b', '#bcae72', '#6f8e42'];
  for (let j = 0, n = 0; j < 20; j++) for (let i = 0; i < 28; i++, n++) {
    g.save();
    g.translate((i + 0.5) * W / 27, (j + 0.5) * H / 19); g.rotate(-0.35 + azar(n) * 0.5 + (azar(n * 3) > 0.75 ? 1.57 : 0));
    let y = -110;
    for (let f = 0; y < 110; f++) {
      const alto = 12 + azar(n * 31 + f) * 17;
      let x = -120;
      for (let q = 0; x < 120; q++) {
        const largo = 40 + azar(n * 17 + f * 5 + q) * 80, v = azar(n * 7 + f * 13 + q * 3);
        g.fillStyle = verdes[Math.floor(v * verdes.length)]; g.fillRect(x, y, largo - 1, alto - 1);
        if (v > 0.35) { g.fillStyle = 'rgba(60,70,20,.16)'; for (let s = 2; s < alto - 1; s += 3) g.fillRect(x, y + s, largo - 1, 1); }
        x += largo;
      }
      y += alto;
    }
    g.restore();
  }
  // acequias
  g.strokeStyle = 'rgba(86,124,120,.7)'; g.lineWidth = 2;
  for (let n = 0; n < 26; n++) {
    g.beginPath(); let x = azar(n + 5) * W, y = azar(n + 9) * H; g.moveTo(x, y);
    for (let s = 0; s < 12; s++) { x += 55 + azar(n * 9 + s) * 50; y += (azar(n * 5 + s) - 0.45) * 60; g.lineTo(x, y); }
    g.stroke();
  }
  const mancha = (x, y, r, color, a = 1) => {
    const d = g.createRadialGradient(X(x), Y(y), r * k * 0.72, X(x), Y(y), r * k);
    d.addColorStop(0, color); d.addColorStop(1, color.replace(/[\d.]+\)$/, '0)'));
    g.globalAlpha = a; g.fillStyle = d; g.beginPath(); g.arc(X(x), Y(y), r * k, 0, 7); g.fill(); g.globalAlpha = 1;
  };
  mancha(mapa.casco[0], mapa.casco[1], 125, 'rgba(200,184,150,1)', 0.75);
  // arrozales del sur
  for (let n = 0; n < 420; n++) { const x = -2600 + azar(n + 0.7) * 6200, y = -3080 + azar(n * 3 + 1) ** 1.6 * 1250; g.fillStyle = ['#8fae5a', '#7fa59c', '#9bb865', '#88aea6'][n % 4]; g.globalAlpha = 0.85; g.save(); g.translate(X(x), Y(y)); g.rotate(-0.2); g.fillRect(0, 0, 46 + azar(n * 5) * 46, 22 + azar(n * 9) * 22); g.restore(); }
  g.globalAlpha = 1;
  // dentro de la muralla: tierra pisada, hierbajos y la huella de lo que hubo
  if (mapa.muralla) {
    const dentro = new Path2D(); mapa.muralla.lienzos.forEach(([, pts], i) => pts.forEach(([x, y], j) => (i || j ? dentro.lineTo(X(x), Y(y)) : dentro.moveTo(X(x), Y(y))))); dentro.closePath();
    g.save(); g.fillStyle = '#b9a67e'; g.fill(dentro); g.clip(dentro);
    for (let n = 0; n < 2600; n++) { const x = -1400 + azar(n + 0.4) * 1500, y = 80 + azar(n * 3 + 0.9) * 1580, r = 10 + azar(n * 5) * 34; g.globalAlpha = 0.16 + azar(n * 7) * 0.2; g.fillStyle = ['#8f9a58', '#a8925f', '#cbb98f', '#97a063', '#c2ab7c'][n % 5]; g.beginPath(); g.ellipse(X(x), Y(y), r * k, r * k * 0.6, azar(n) * 3, 0, 7); g.fill(); }
    g.lineWidth = 1.2; g.strokeStyle = '#8d7a56'; for (let n = 0; n < 520; n++) { g.globalAlpha = 0.45; g.save(); g.translate(X(-1380 + azar(n + 0.6) * 1460), Y(110 + azar(n * 3 + 0.2) * 1500)); g.rotate(azar(Math.floor(n / 9)) * 1.57); g.strokeRect(0, 0, 4 + azar(n) * 8, 4 + azar(n * 2) * 6); g.restore(); }
    g.restore(); g.globalAlpha = 1;
  }
  // playa y muelles
  const p = new Path2D();
  for (const pol of mapa.mar) for (const a of pol) { pares(a).forEach(([x, y], i) => (i ? p.lineTo(X(x), Y(y)) : p.moveTo(X(x), Y(y)))); p.closePath(); }
  g.save(); g.beginPath(); g.rect(X(3300), Y(2900), W, 2350 * k); g.clip(); g.lineWidth = 190 * k; g.strokeStyle = '#e3cf9f'; g.stroke(p); g.restore();
  g.save(); g.beginPath(); g.rect(X(2900), Y(-440), W, H); g.clip(); g.lineWidth = 330 * k; g.strokeStyle = '#b5ada0'; g.lineJoin = 'round'; g.stroke(p); g.restore();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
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
    const [x0, y0, x1, y1] = mapa.limite, F = 5000;
    const forma = (a) => pares(a).map(([x, y]) => new THREE.Vector2(x, y));
    const hoyos = [...mapa.cauce, ...mapa.nuevo].map((p) => new THREE.Path(forma(p[0])));
    const suelo = new THREE.Shape([[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map((p) => new THREE.Vector2(...p)));
    suelo.holes = hoyos;
    const g = new THREE.ShapeGeometry(suelo), uv = g.attributes.uv, pos = g.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) - x0) / (x1 - x0), (pos.getY(i) - y0) / (y1 - y0));
    g.rotateX(-Math.PI / 2);
    this.poner(g, conDetalle(new THREE.MeshLambertMaterial({ map: pintar(mapa) }), 'campo')).receiveShadow = true;
    // horizonte: tierra hacia el interior y mar al este
    const lejos = new Piezas();
    lejos.tinte('#93a359');
    for (const q of [[x0 - F, y0 - F, x0, y1 + F], [x0, y1, 3850, y1 + F], [x0, y0 - F, 3700, y0]]) lejos.tapa([[[q[0], q[1]], [q[2], q[1]], [q[2], q[3]], [q[0], q[3]]]], -0.5);
    lejos.tinte('#81914c').cuadro([x0, y0, -0.5], [x0, y1, -0.5], [x0, y1, 0], [x0, y0, 0], [-1, 0, 0]);
    this.grupo.add(lejos.malla(conDetalle(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), 'campo')));
    this.ondas = ondas();
    const agua = (color, rep) => {
      const n = this.ondas.clone(); n.repeat.set(rep, rep); n.needsUpdate = true;
      (this.mapasAgua ??= []).push(n);
      return new THREE.MeshStandardMaterial({ color, normalMap: n, normalScale: new THREE.Vector2(0.35, 0.35), roughness: 0.28, metalness: 0.05 });
    };
    const plano = (poligonos, h, m, esc) => {
      const s = new Piezas();
      for (const p of poligonos) s.tapa(p.map(pares), h, esc);
      const malla = s.malla(m); malla.receiveShadow = true; this.grupo.add(malla);
      return malla;
    };
    const mar = agua('#2f7f9b', 1);
    plano(mapa.mar, 0.35, mar, 1 / 90);
    plano([[[x1, y0 - F, x1 + F, y0 - F, x1 + F, y1 + F, x1, y1 + F]], [[3700, y0 - F, x1, y0 - F, x1, y0, 3700, y0]], [[3850, y1, x1, y1, x1, y1 + F, 3850, y1 + F]]], 0.35, mar, 1 / 90);
    // la Albufera, más cerca que en la realidad para que se vea
    const orilla = (r, rx, ry) => Array.from({ length: 60 }, (_, i) => { const a = (i / 60) * 6.2832, k = r * (1 + 0.09 * Math.sin(a * 3 + 1) + 0.06 * Math.sin(a * 7)); return [900 + rx * k * Math.cos(a), -4900 + ry * k * Math.sin(a)]; });
    const lago = new Piezas(); lago.tapa([orilla(1, 1900, 1150)], 0.2, 1 / 90); this.grupo.add(lago.malla(agua('#4f8d94', 1)));
    const marjal = new Piezas(); marjal.tinte('#8fae5a').tapa([orilla(1.45, 1900, 1150)], -0.3);
    for (let i = 0; i < 260; i++) { const a = azar(i) * 6.28, k = 1.06 + azar(i * 3) * 0.32, x = 900 + 1900 * k * Math.cos(a), y = -4900 + 1150 * k * Math.sin(a); if (y > y0 - 130) continue; marjal.tinte(['#7fa59c', '#9bb865', '#a9b45c'][i % 3]).tapa([[[x, y], [x + 120, y - 15], [x + 130, y + 45], [x + 8, y + 60]]], -0.15); }
    this.grupo.add(marjal.malla(new THREE.MeshLambertMaterial({ vertexColors: true })));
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
    this.tierra.color.set(h('jardin') ? '#7ba24a' : h('plansur') ? '#b8a16c' : '#a3a062');
  }

  /** Árboles del cauce: solo cuando es jardín. */
  arboles(hechos) {
    if (!hechos.includes('jardin')) return [];
    const curva = new THREE.CatmullRomCurve3(this.mapa.eje.map(([x, y]) => new THREE.Vector3(x, y, 0))), r = [];
    for (let i = 0; i < 1100; i++) {
      const t = azar(i + 0.3), p = curva.getPointAt(t), q = curva.getTangentAt(t), d = (azar(i * 3 + 1) - 0.5) * 122;
      if (Math.abs(d - 14) < 6 || Math.abs(d + 22) < 5) continue;
      r.push({ x: p.x - q.y * d, y: p.y + q.x * d, h: -HONDO, e: 6 + azar(i * 7) * 4, k: i % 5 === 0 ? 'palmera' : i % 3 ? 'arbol' : 'pino', g: azar(i) * 6 });
    }
    return r;
  }

  mover(t) { for (const n of this.mapasAgua) n.offset.set(t * 0.006, t * 0.004); }
}
