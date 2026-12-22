// Lo propio del campus: códigos de los edificios, esculturas y vías del tranvía.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { azarDe } from './ciudad.js';
import { Piezas } from './geometria.js';
import { puntos } from './mapa.js';
import { ESTILOS } from './upv.js';

function rotulos(zona) {
  const L = 128, C = 12, filas = Math.ceil(zona.rotulos.length / C), c = document.createElement('canvas');
  c.width = C * L; c.height = filas * L;
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.font = '800 88px Helvetica, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const p = new Piezas();
  zona.rotulos.forEach(([codigo, alto, ...caras], n) => {
    const i = n % C, j = Math.floor(n / C), lado = 3.2;
    g.fillText(codigo, (i + 0.5) * L, (j + 0.54) * L);
    const u0 = i / C, u1 = (i + 1) / C, v1 = 1 - j / filas, v0 = 1 - (j + 1) / filas;
    const h = Math.max(1.2, Math.min(alto / 10 - lado - 0.4, 5.5));
    p.tinte(ESTILOS[codigo]?.[2] ?? '#6b1f2a');
    for (const [x, y, grados] of caras) {
      const r = (grados * Math.PI) / 180, nx = Math.cos(r), ny = Math.sin(r);
      const e = (s, z) => [x / 10 + nx * 0.18 - ny * s, y / 10 + ny * 0.18 + nx * s, z];
      p.cuadro(e(-lado / 2, h), e(lado / 2, h), e(lado / 2, h + lado), e(-lado / 2, h + lado), [nx, ny, 0], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
    }
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 16;
  return p.malla(new THREE.MeshStandardMaterial({ map: t, vertexColors: true, roughness: 0.6, transparent: true, alphaTest: 0.35, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
}

// Las esculturas están en su sitio real, pero su forma es una interpretación libre a partir del título.
const FORMAS = [
  [/obelisco|tótem|torre|vertical|pascua/i, () => [-0.7, 0, 0.7].map((x, i) => new THREE.BoxGeometry(0.4, 3.4 - i * 0.7, 0.4).translate(x, 1.7 - i * 0.35, 0))],
  [/pirámide/i, () => [new THREE.ConeGeometry(1.3, 2.4, 4).rotateX(Math.PI).translate(0, 1.2, 0)]],
  [/gotas|pléyades|origen|cósmico|éter/i, () => [[0, 0.7, 0, 0.7], [1.1, 0.45, 0.4, 0.45], [-0.8, 0.35, 0.7, 0.35], [0.1, 1.75, 0, 0.42]].map(([x, y, z, r]) => new THREE.SphereGeometry(r, 16, 10).translate(x, y, z))],
  [/círculo|horologium|móvil|resonans|viento|integra/i, () => [new THREE.TorusGeometry(1.25, 0.16, 8, 32).translate(0, 1.5, 0), new THREE.TorusGeometry(0.75, 0.12, 8, 28).rotateY(1.1).translate(0, 1.5, 0)]],
  [/mujer|muchacha|figura|torso|torero|dança|hombre|pareja|otoño|alegor/i, () => [new THREE.CapsuleGeometry(0.34, 1.2, 4, 10).translate(0, 1, 0), new THREE.SphereGeometry(0.27, 12, 8).translate(0.05, 2.15, 0)]],
  [/toro/i, () => [new THREE.BoxGeometry(2, 1, 0.6).translate(0, 1.3, 0), new THREE.BoxGeometry(0.55, 0.6, 0.5).translate(1.2, 1.6, 0), ...[-0.8, 0.8].map((x) => new THREE.BoxGeometry(0.25, 0.9, 0.5).translate(x, 0.4, 0))]],
  [/./, () => [new THREE.BoxGeometry(1.5, 0.5, 0.5).rotateZ(0.6).translate(0, 1.1, 0), new THREE.BoxGeometry(0.45, 2.2, 0.45).rotateZ(-0.25).translate(0.3, 1.1, 0), new THREE.BoxGeometry(0.9, 0.35, 1.1).translate(-0.3, 0.2, 0)]],
];
const METALES = ['#8a4a2c', '#b9bec2', '#c0392b', '#3a3f45', '#d9a62e', '#6b7f86'];

function esculturas(zona, mapa) {
  const partes = [];
  zona.esculturas.forEach(([x, y, titulo], n) => {
    x /= 10; y /= 10;
    const h = mapa.pisa(x, y, 0).h, color = new THREE.Color(/rojo/i.test(titulo) ? '#c0261d' : METALES[Math.floor(azarDe(n + 5) * METALES.length)]);
    const forma = FORMAS.find(([r]) => r.test(titulo || '-'))[1]().map((g) => (g.index ? g.toNonIndexed() : g));
    const g = mergeGeometries(forma).rotateY(azarDe(n) * 6.3).translate(0, 0.35, 0), todo = [[g, color], [new THREE.BoxGeometry(2.2, 0.35, 2.2).translate(0, 0.17, 0).toNonIndexed(), new THREE.Color('#cfcac0')]];
    for (const [q, c] of todo) {
      q.translate(x, h, -y);
      q.setAttribute('color', new THREE.BufferAttribute(new Float32Array(q.attributes.position.count * 3).map((_, i) => [c.r, c.g, c.b][i % 3]), 3));
      partes.push(q);
    }
    mapa.poste(x, y, 1.1, h - 1, h + 3);
  });
  return new THREE.Mesh(mergeGeometries(partes), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, metalness: 0.35 }));
}

function vias(zona) {
  const p = new Piezas().tinte('#8d9196');
  for (const v of zona.vias) {
    const l = puntos(v);
    for (let i = 1; i < l.length; i++) {
      const [a, b] = [l[i - 1], l[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d;
      for (const s of [-0.5, 0.5]) {
        const e = (q, w) => [q[0] + nx * (s + w), q[1] + ny * (s + w), 0.07];
        p.cuadro(e(a, -0.06), e(b, -0.06), e(b, 0.06), e(a, 0.06), [0, 0, 1]);
      }
    }
  }
  return p.malla(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, metalness: 0.6, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }));
}

export function crearCampus(zona, mapa) {
  const grupo = new THREE.Group();
  if (zona.rotulos.length) grupo.add(rotulos(zona));
  if (zona.esculturas.length) { const e = esculturas(zona, mapa); e.castShadow = true; grupo.add(e); }
  if (zona.vias.length) grupo.add(vias(zona));
  for (const m of grupo.children) m.receiveShadow = true;
  return grupo;
}
