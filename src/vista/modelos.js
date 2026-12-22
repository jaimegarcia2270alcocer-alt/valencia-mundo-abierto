// Carga los modelos GLB (van dentro del propio programa) y los deja como una sola geometría con colores.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { arboles } from './arboles.js';
import pinturaReactor from '../modelos/transporte/reactor.png?inline';
import pinturaAvioneta from '../modelos/transporte/avioneta.png?inline';
import paleta from '../modelos/talleres/colormap.png?inline';

const ARCHIVOS = import.meta.glob('../modelos/**/*.glb', { query: '?inline', import: 'default', eager: true });

function bytes(url) {
  const b = atob(url.slice(url.indexOf(',') + 1)), a = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
  return a.buffer;
}

/** Junta las piezas de un modelo. Los materiales lisos pasan a color de vértice. */
function fundir(escena) {
  const partes = [];
  escena.updateMatrixWorld(true);
  escena.traverse((o) => {
    if (!o.isMesh) return;
    const g = o.geometry.clone().applyMatrix4(o.matrixWorld), n = g.attributes.position.count, c = new Float32Array(n * 3), v = g.attributes.color, m = o.material.color;
    for (let i = 0; i < n; i++) v ? c.set([v.getX(i), v.getY(i), v.getZ(i)], i * 3) : c.set([m.r, m.g, m.b], i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
    for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(a)) g.deleteAttribute(a);
    partes.push(g.index ? g.toNonIndexed() : g);
  });
  const g = mergeGeometries(partes);
  g.computeBoundingBox();
  return g;
}

export async function cargarModelos() {
  // la paleta de los talleres se carga aparte: cargador sin enlaces externos dentro del GLB
  const gestor = new THREE.LoadingManager();
  gestor.setURLModifier((u) => (u.endsWith('colormap.png') ? paleta : u));
  const cargador = new GLTFLoader(gestor), m = {};
  await Promise.all(Object.entries(ARCHIVOS).map(async ([ruta, url]) => {
    const { scene } = await cargador.parseAsync(bytes(url), '');
    const n = ruta.split('/').pop().replace('.glb', '');
    m[n] = fundir(scene);
  }));
  const [textura, reactor, avioneta] = await Promise.all([paleta, pinturaReactor, pinturaAvioneta].map(async (u) => Object.assign(await new THREE.TextureLoader().loadAsync(u), { colorSpace: THREE.SRGBColorSpace, flipY: false })));
  return { ...m, ...arboles(), paleta: textura, pinturas: { reactor, avioneta } };
}
