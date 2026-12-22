// Monumentos modelados por código. Cada uno se dibuja con su eje largo en X, Z hacia el sur y el suelo en Y=0,
// y se coloca con el centro, el tamaño y el ángulo reales de su planta.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { REFLEJA } from './ciudad.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const BLANCO = new THREE.MeshStandardMaterial({ color: '#f6f4ee', roughness: 0.5, side: THREE.DoubleSide });
const HORMIGON = new THREE.MeshStandardMaterial({ color: '#e3e0d8', roughness: 0.75, side: THREE.DoubleSide });
const CRISTAL = new THREE.MeshStandardMaterial({ color: '#5d8496', roughness: 0.08, metalness: 0.55, side: THREE.DoubleSide });
const AZUL = new THREE.MeshStandardMaterial({ color: '#27418f', roughness: 0.25, metalness: 0.2, side: THREE.DoubleSide });
const TERRAZA = new THREE.MeshStandardMaterial({ color: '#56713f', roughness: 1 });

/** Superficie a partir de una función f(u, v) -> [x, y, z], con u y v entre 0 y 1. */
function lamina(f, nu, nv) {
  const pos = [], indice = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) pos.push(...f(i / nu, j / nv));
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
    indice.push(a, b, d, a, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(indice);
  g.computeVertexNormals();
  return g;
}

/** Tubo que pasa por unos puntos [x, y, z]; el radio puede ir de r a r2. */
function tubo(lista, r, r2 = r, n = 14, lados = 5) {
  const curva = lista.length === 2 ? new THREE.LineCurve3(V(...lista[0]), V(...lista[1]))
    : new THREE.CatmullRomCurve3(lista.map((p) => V(...p)));
  const pasos = lista.length === 2 ? 1 : n, g = new THREE.TubeGeometry(curva, pasos, 1, lados), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const t = Math.floor(i / (lados + 1)) / pasos, c = curva.getPointAt(t), k = r + (r2 - r) * t;
    p.setXYZ(i, c.x + (p.getX(i) - c.x) * k, c.y + (p.getY(i) - c.y) * k, c.z + (p.getZ(i) - c.z) * k);
  }
  g.deleteAttribute('uv');
  return g;
}

const caja = (x, y, z, a, b, c) => {
  const g = new THREE.BoxGeometry(a, b, c).translate(x, y, z);
  g.deleteAttribute('uv');
  return g;
};

function pieza(material, geometrias) {
  const m = new THREE.Mesh(mergeGeometries(geometrias), material);
  m.castShadow = m.receiveShadow = true;
  return m;
}

// El ojo: cubierta blanca de costillas, párpado de cristal y esfera dentro.
function hemisferic(largo, ancho) {
  const L = largo / 2, W = ancho / 2, H = 25, G = Math.PI / 180;
  const punto = (u, grados) => {
    const s = u * 2 - 1, k = Math.max(0, 1 - s * s);
    return [s * L, 1.2 + H * k ** 0.62 * Math.sin(grados * G), W * k ** 0.8 * Math.cos(grados * G)];
  };
  const casco = [lamina((u, v) => punto(u, 48 + v * 84), 48, 12)];
  const costillas = [], vidrio = [];
  for (const [a, b] of [[4, 48], [132, 176]]) {
    vidrio.push(lamina((u, v) => punto(0.05 + u * 0.9, a + v * (b - a)).map((c, i) => (i ? c * 0.965 : c)), 40, 6));
    for (let i = 0; i <= 30; i++) {
      const u = 0.06 + (i / 30) * 0.88;
      costillas.push(tubo([0, 1, 2, 3].map((k) => punto(u, a + (k / 3) * (b - a))), 0.26, 0.2, 5, 4));
    }
    costillas.push(tubo(Array.from({ length: 20 }, (_, i) => punto(0.01 + (i / 19) * 0.98, a === 4 ? 48 : 132)), 0.6, 0.6, 40));
  }
  const suelo = lamina((u, v) => { const [x, , z] = punto(u, 0); return [x * 1.03, 1.2, z * 1.12 * (1 - 2 * v)]; }, 40, 2);
  const borde = [-1, 1].map((s) => lamina((u, v) => { const [x, , z] = punto(u, 0); return [x * 1.03, 1.2 * v, s * z * 1.12]; }, 40, 1));
  const esfera = new THREE.SphereGeometry(15, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.25, 1.2, 0.95).translate(0, 1.2, 0);
  return [pieza(BLANCO, [...casco, ...costillas]), pieza(HORMIGON, [suelo, ...borde]), pieza(CRISTAL, vidrio), new THREE.Mesh(esfera, BLANCO)];
}

// El esqueleto: pórticos repetidos, cubierta en dientes de sierra y gran muro de cristal al río.
function museu(largo) {
  const L = largo - 6, W = 74, H = 42, N = 15, paso = L / N, blanco = [], vidrio = [];
  const perfil = (t) => { // de sur (contrafuertes) a norte (cristalera)
    const z = W / 2 - t * W;
    return [z, 21 + (H - 21) * Math.sin(Math.min(1, t * 1.18) * Math.PI * 0.62)];
  };
  for (let i = 0; i <= N; i++) {
    const x = -L / 2 + i * paso;
    for (const s of [-1, 1]) {
      const x2 = x + s * paso * 0.5;
      if (Math.abs(x2) > L / 2 + 0.1) continue;
      blanco.push(tubo([[x, 0, W / 2 + 15], [x + s * paso * 0.12, 11, W / 2 + 7], [x2, 21, W / 2]], 0.95, 0.5, 8));
      blanco.push(tubo([[x, 0, W / 2 - 4], [x2, 21, W / 2]], 0.6, 0.45));
      blanco.push(tubo([[x, 0, -W / 2 - 7], [x2, perfil(1)[1], -W / 2]], 0.75, 0.45));
    }
    blanco.push(tubo([0, 0.25, 0.5, 0.75, 1].map((t) => [x, perfil(t)[1] + 1.4, perfil(t)[0]]), 0.55, 0.55, 14));
  }
  const pliegue = (x) => Math.abs((((x + L / 2) / paso) % 1) - 0.5) * 2; // 1 en los pórticos, 0 en medio
  blanco.push(lamina((u, v) => {
    const x = -L / 2 + u * L, [z, y] = perfil(v);
    return [x, y + 5.5 * (1 - pliegue(x)) * (0.45 + 0.55 * v) + 0.6, z];
  }, N * 4, 12));
  vidrio.push(lamina((u, v) => [-L / 2 + u * L, 21.3 * v, W / 2 - 2 + 2 * v], 30, 3));
  vidrio.push(lamina((u, v) => [-L / 2 + u * L, perfil(1)[1] * v, -W / 2 - 5 + 5 * v], 60, 6));
  for (const s of [-1, 1]) {
    vidrio.push(lamina((u, v) => { const [z, y] = perfil(u); return [(s * L) / 2, y * v, z]; }, 16, 4));
    for (let k = 0; k <= 8; k++) { const [z, y] = perfil(k / 8); blanco.push(tubo([[(s * L) / 2 + s * 5, 0, z * 1.1], [(s * L) / 2, y + 1, z]], 0.6, 0.35)); }
  }
  for (let k = 1; k < 5; k++) blanco.push(tubo([[-L / 2, k * 7, -W / 2 - 5 + k * 0.85], [L / 2, k * 7, -W / 2 - 5 + k * 0.85]], 0.18));
  return [pieza(BLANCO, blanco), pieza(CRISTAL, vidrio), pieza(HORMIGON, [caja(0, 0.6, 2, L + 14, 1.2, W + 34)])];
}

// El casco con la gran pluma que vuela por encima.
function palau(largo, ancho) {
  const L = largo / 2, W = ancho / 2, G = Math.PI / 180;
  const casco = (escala, H) => (u, grados) => {
    const s = (u * 2 - 1) * 0.985, k = Math.max(0, 1 - s * s);
    return [s * L * escala, H * k ** 0.55 * Math.sin(grados * G) * (1 + 0.1 * s), W * escala * k ** 0.72 * Math.cos(grados * G)];
  };
  const fuera = casco(1, 60), dentro = casco(0.86, 52), blanco = [], cristales = [], losas = [], verde = [];
  for (const [a, b] of [[0, 66], [114, 180]]) {
    blanco.push(lamina((u, v) => { // concha recortada en diagonal, como un yelmo
      const corte = 1 - 0.55 * Math.max(0, (u - 0.5) * 2) ** 1.6;
      return fuera(u, a === 0 ? v * b * corte : 180 - v * 66 * corte);
    }, 56, 12));
  }
  cristales.push(lamina((u, v) => dentro(0.05 + u * 0.9, 8 + v * 164), 44, 18));
  for (const [y, k] of [[14, 0.93], [24, 0.86], [34, 0.76], [43, 0.62]]) {
    const borde = (u, v) => { const s = u * 2 - 1; return [s * L * k, y, W * k * 1.04 * (1 - s * s) ** 0.72 * (1 - 2 * v)]; };
    losas.push(lamina(borde, 40, 2), lamina((u, v) => { const [x, , z] = borde(u, v < 0.5 ? 0 : 1); return [x, y - 1.6 * ((v * 2) % 1 || (v === 1 ? 1 : 0)), z]; }, 40, 2));
    verde.push(...[-0.35, 0, 0.35].map((s) => caja(s * L * k, y + 0.5, 0, 16, 1, W * k * 1.2)));
  }
  const eje = new THREE.CatmullRomCurve3([V(-L * 1.12, 2, 0), V(-L * 0.93, 38, 0), V(-L * 0.4, 67, 0), V(L * 0.2, 73, 0), V(L * 0.72, 64, 0), V(L * 1.08, 49, 0)]);
  const pluma = (alza) => (u, v) => {
    const p = eje.getPointAt(u), t = eje.getTangentAt(u), w = (3.5 + 6.5 * Math.sin(Math.min(1, u * 1.25) * Math.PI * 0.5)) * (1 - 0.75 * Math.max(0, u - 0.6) / 0.4);
    const q = v * 2 - 1, c = alza * (1 - q * q) * 2.6;
    return [p.x - t.y * c, p.y + t.x * c, q * w];
  };
  blanco.push(lamina(pluma(1), 60, 8), lamina(pluma(-0.35), 60, 8));
  for (const s of [-1, 1]) blanco.push(tubo([[-L * 0.55, 50, s * 9], [-L * 0.5, 64, s * 5]], 1, 0.7));
  return [pieza(BLANCO, blanco), pieza(CRISTAL, cristales), pieza(HORMIGON, losas), pieza(TERRAZA, verde)];
}

// Cáliz azul y blanco de costillas apuntadas.
function agora(largo, ancho) {
  const L = largo / 2, W = ancho / 2, blanco = [], azul = [];
  const alto = (s) => 68 - 22 * s * s;
  const medio = (s) => W * Math.max(0, 1 - Math.abs(s) ** 1.9);
  const lado = (s, t, q) => [s * L * (1 - 0.1 * t), alto(s) * Math.sin((t * Math.PI) / 2) ** 1.05, q * medio(s) * Math.cos((t * Math.PI) / 2) ** 0.75];
  for (const q of [-1, 1]) {
    azul.push(lamina((u, v) => lado((u * 2 - 1) * 0.99, v, q * 0.95), 48, 14));
    for (let i = 0; i <= 32; i++) {
      const s = (i / 16 - 1) * 0.985;
      blanco.push(tubo(Array.from({ length: 8 }, (_, k) => lado(s, k / 7, q)), 0.55, 0.4, 12, 4));
    }
  }
  blanco.push(tubo(Array.from({ length: 13 }, (_, k) => lado(k / 6 - 1, 1, 0)), 1, 1, 30));
  for (let i = 0; i <= 24; i++) { const s = i / 12 - 1, p = lado(s, 1, 0); blanco.push(tubo([p, [p[0] * 1.02, p[1] + 9 * (1 - 0.6 * s * s), 0]], 0.35, 0.12)); }
  return [pieza(BLANCO, blanco), pieza(AZUL, azul)];
}

// Restaurante Submarino: ocho lóbulos de paraboloide hiperbólico (Félix Candela).
function submari() {
  const R = 22, g = lamina((u, v) => {
    const a = u * Math.PI * 2, r = v * R, b = ((((a / (Math.PI / 4)) % 1) + 1) % 1 - 0.5) * (Math.PI / 4);
    const p = r * Math.cos(b), q = r * Math.sin(b);
    return [r * Math.cos(a), Math.max(0, 6 + 0.0159 * p * p - 0.165 * q * q), r * Math.sin(a)];
  }, 128, 14);
  const vidrio = new THREE.CylinderGeometry(14, 14, 6.5, 32, 1, true).translate(0, 3.2, 0);
  return [pieza(BLANCO, [g]), new THREE.Mesh(vidrio, CRISTAL)];
}

function aviari(largo) {
  const g = new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(largo / 2, 5));
  const bola = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#dfe3e2' }));
  bola.position.y = largo * 0.36;
  return [bola];
}

// Paseo ajardinado bajo arcos blancos.
function umbracle(largo, ancho) {
  const W = ancho / 2, N = 54, fino = [], grueso = [];
  for (let i = 0; i <= N; i++) {
    const x = -largo / 2 + (i / N) * largo, fijo = i % 2 === 0;
    const arco = Array.from({ length: 9 }, (_, k) => { const t = k / 4 - 1; return [x, 4 + (fijo ? 15 : 12.5) * (1 - Math.abs(t) ** 2.3), t * W]; });
    (fijo ? grueso : fino).push(tubo(arco, fijo ? 0.38 : 0.16, fijo ? 0.38 : 0.16, 16, 4));
  }
  for (const t of [-0.75, -0.4, 0, 0.4, 0.75]) fino.push(tubo([[-largo / 2, 3.7 + 14 * (1 - Math.abs(t) ** 2.3), t * W], [largo / 2, 3.7 + 14 * (1 - Math.abs(t) ** 2.3), t * W]], 0.13));
  const basa = caja(0, 2, 0, largo, 4, ancho);
  const verde = [-1, 0, 1].map((s) => caja(0, 4.3, s * W * 0.55, largo * 0.96, 0.6, 5));
  const palmeras = [];
  for (let i = 0; i < 40; i++) {
    const x = -largo * 0.47 + (i / 39) * largo * 0.94, z = ((i % 3) - 1) * W * 0.55;
    palmeras.push(new THREE.ConeGeometry(1.7, 2.6, 7).rotateX(Math.PI).translate(x, 9.4, z).toNonIndexed(), new THREE.CylinderGeometry(0.16, 0.2, 4.5, 5).translate(x, 6.6, z).toNonIndexed());
  }
  return [pieza(BLANCO, [...grueso, ...fino]), pieza(HORMIGON, [basa]), pieza(TERRAZA, verde), pieza(TERRAZA, palmeras)];
}

const TALLER = { hemisferic, museu, palau, agora, submari, aviari, umbracle };

// Puente de l'Assut de l'Or: pilono curvo inclinado hacia atrás y abanico de cables.
export const PILONO = { x: 232, y: -103 };
function assut() {
  const g = new THREE.Group();
  const mastil = [[0, 0, 0], [-9, 32, 0], [-21, 68, 0], [-40, 100, 0], [-62, 123, 0]];
  const curva = new THREE.CatmullRomCurve3(mastil.map((p) => V(...p)));
  const cables = [];
  for (let i = 0; i < 29; i++) {
    const t = i / 28, p = curva.getPointAt(0.3 + 0.7 * t);
    cables.push(tubo([p.toArray(), [28 + t * 172, 0.6, 0]], 0.13, 0.13, 1, 4));
  }
  const tope = curva.getPointAt(1).toArray();
  for (const z of [-3, -1, 1, 3]) cables.push(tubo([tope, [-66, 0.3, z]], 0.22, 0.22, 1, 4));
  g.add(pieza(BLANCO, [tubo(mastil, 3, 1.1, 30, 8), ...cables]));
  g.position.set(PILONO.x, 0, -PILONO.y);
  g.rotation.y = Math.atan2(244, 280);
  return g;
}

export function crearMonumentos(zona) {
  const grupo = new THREE.Group();
  for (const [clave, [x, y, largo, ancho, grados]] of Object.entries(zona.monumentos)) {
    const edificio = zona.edificios.find((e) => e.m === clave), g = new THREE.Group();
    g.name = clave;
    g.add(...TALLER[clave](largo, ancho));
    g.position.set(x, edificio.b / 10, -y);
    g.rotation.y = (grados * Math.PI) / 180;
    grupo.add(g);
  }
  if (zona.monumentos.palau) grupo.add(assut());
  grupo.traverse((o) => { o.layers.enable(REFLEJA); if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  return grupo;
}
