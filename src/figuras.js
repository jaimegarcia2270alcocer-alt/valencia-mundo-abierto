// Modelos de Kenney (CC0): coches, mobiliario urbano y personajes.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { sembrar } from './ciudad.js';

export const COCHES = ['sedan', 'hatchback-sports', 'suv', 'van', 'taxi', 'sedan-sports', 'suv-luxury', 'delivery'];
const ESCALA_COCHE = 1.6;
// Los modelos van dentro del código para que el juego funcione con cualquier alojamiento; las texturas, en public/modelos.
const GLB = import.meta.glob('./modelos/**/*.glb', { query: '?inline', import: 'default', eager: true });
const OBJ = import.meta.glob('./modelos/**/*.obj', { query: '?raw', import: 'default', eager: true });

function leerGlb(carpeta, nombre) {
  const texto = atob(GLB[`./modelos/${carpeta}/${nombre}.glb`].split(',')[1]);
  const datos = Uint8Array.from(texto, (c) => c.charCodeAt(0));
  return new GLTFLoader().parseAsync(datos.buffer, new URL(`modelos/${carpeta}/`, document.baseURI).href);
}

export async function cargarModelos() {
  const obj = new OBJLoader();
  const calle = ['light-curved', 'light-curved-double', 'traffic-light', 'construction-barrier', 'construction-cone', 'dumpster'];
  const [coches, piezas, personaje, hemisferic, banco, papelera] = await Promise.all([
    Promise.all(COCHES.map((n) => leerGlb('coches', n))),
    Promise.all(calle.map((n) => leerGlb('calle', n))),
    leerGlb('personas', 'character-female-a'),
    leerGlb('monumentos', 'hemisferic'),
    obj.parse(OBJ['./modelos/mobiliario/bench.obj']), obj.parse(OBJ['./modelos/mobiliario/trashcan.obj']),
  ]);
  return { coches: coches.map((g) => g.scene), calle: Object.fromEntries(calle.map((n, i) => [n, piezas[i].scene])), personaje, hemisferic: hemisferic.scene, banco, papelera };
}

/** Une un modelo entero en una geometría: { geometria, material } */
function unir(escena, escala, material) {
  escena.updateMatrixWorld(true);
  const partes = [];
  let suyo;
  escena.traverse((o) => {
    if (!o.isMesh) return;
    suyo ??= [o.material].flat()[0];
    const g = o.geometry.clone().applyMatrix4(o.matrixWorld);
    for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(a)) g.deleteAttribute(a);
    partes.push(g.index ? g.toNonIndexed() : g);
  });
  const geometria = mergeGeometries(partes);
  geometria.computeBoundingBox();
  const c = geometria.boundingBox;
  geometria.translate(0, -c.min.y, 0).scale(escala, escala, escala);
  return { geometria, material: material ?? suyo };
}

export function crearMobiliario(zona, mapa, modelos) {
  const grupo = new THREE.Group();
  const sitio = ([x, y, grados], giro) => {
    x /= 10; y /= 10;
    return { x, y, h: mapa.pisa(x, y, 0).h, giro: (grados * Math.PI) / 180 + giro };
  };
  const poner = (modelo, escala, lista, giro, lejos, material) => {
    const { geometria, material: m } = unir(modelo, escala, material);
    sembrar(grupo, geometria, m, lista.map((p) => sitio(p, giro)), lejos);
  };
  const { calle } = modelos, { muebles } = zona, G = Math.PI / 2;
  poner(calle['light-curved'], 12, muebles.farola, -G, 500);
  poner(calle['traffic-light'], 7, muebles.semaforo, G, 400);
  poner(calle.dumpster, 6.5, muebles.contenedor, 0, 350);
  const alto = (m) => new THREE.Box3().setFromObject(m).getSize(new THREE.Vector3());
  const b = alto(modelos.banco);
  modelos.banco.scale.multiply(new THREE.Vector3(1.8 / b.x, 0.85 / b.y, 0.65 / b.z));
  poner(modelos.banco, 1, muebles.banco, G, 250,
    new THREE.MeshStandardMaterial({ color: '#a9793f', roughness: 0.8 }));
  poner(modelos.papelera, 1.05 / alto(modelos.papelera).y, muebles.papelera, 0, 200,
    new THREE.MeshStandardMaterial({ color: '#3f6b55', roughness: 0.7 }));

  // vallas y conos donde la calle sigue por un túnel que aún no existe
  const vallas = [], conos = [];
  for (const [x, y, grados, ancho] of zona.bocas) {
    const r = (grados * Math.PI) / 180, w = ancho / 20;
    for (let d = -w + 1; d <= w - 0.8; d += 2.2) vallas.push([x - Math.sin(r) * d * 10, y + Math.cos(r) * d * 10, grados]);
    for (let d = -w; d <= w; d += 1.8) conos.push([x - Math.cos(r) * 35 - Math.sin(r) * d * 10, y - Math.sin(r) * 35 + Math.cos(r) * d * 10, grados]);
    const a = [x / 10 - Math.sin(r) * w, y / 10 + Math.cos(r) * w], b = [x / 10 + Math.sin(r) * w, y / 10 - Math.cos(r) * w];
    mapa.tramo(a, b, -1, 1.5);
  }
  if (vallas.length) {
    poner(calle['construction-barrier'], 9, vallas, 0, 400);
    poner(calle['construction-cone'], 8, conos, 0, 250);
  }

  // coches aparcados: se puede entrar en cualquiera
  const aparcados = zona.aparcados.map(([x, y, grados, modelo]) => ({ ...sitio([x, y, grados], G), rumbo: (grados * Math.PI) / 180, modelo }));
  COCHES.forEach((_, i) => {
    const { geometria, material } = unir(modelos.coches[i], ESCALA_COCHE);
    sembrar(grupo, geometria, material, aparcados.filter((a) => a.modelo === i), 420);
  });
  for (const a of aparcados) {
    const c = Math.cos(a.rumbo) * 1.2, s = Math.sin(a.rumbo) * 1.2;
    a.obstaculo = { a: [a.x - c, a.y - s], b: [a.x + c, a.y + s], r: 1, abajo: -1, arriba: 1.6 };
    mapa.apuntar(a.obstaculo, a.x - 4, a.y - 4, a.x + 4, a.y + 4);
  }
  return { grupo, aparcados };
}

/** Coche conducible, con ruedas que giran. */
export function montarCoche(modelos, tipo) {
  const grupo = new THREE.Group(), interior = modelos.coches[tipo].clone(true);
  interior.scale.setScalar(ESCALA_COCHE);
  interior.rotation.y = Math.PI / 2;
  grupo.add(interior);
  grupo.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  const ruedas = [];
  interior.traverse((o) => { if (/^wheel-(front|back)-(left|right)$/.test(o.name)) { o.rotation.order = 'YXZ'; ruedas.push(o); } });
  return { grupo, ruedas, delante: ruedas.filter((r) => r.name.includes('front')) };
}

/** Personaje con animaciones de estar quieto, andar, correr y saltar. */
export function montarPersona({ personaje }) {
  const grupo = new THREE.Group(), cuerpo = personaje.scene;
  const alto = new THREE.Box3().setFromObject(cuerpo).getSize(new THREE.Vector3()).y;
  cuerpo.scale.setScalar(1.75 / alto);
  cuerpo.rotation.y = Math.PI / 2;
  grupo.add(cuerpo);
  grupo.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; } });
  const mezcla = new THREE.AnimationMixer(cuerpo), acciones = {};
  for (const n of ['idle', 'walk', 'sprint', 'jump']) acciones[n] = mezcla.clipAction(THREE.AnimationClip.findByName(personaje.animations, n));
  let actual = 'idle';
  acciones.idle.play();
  return {
    grupo,
    animar(dt, nombre, ritmo = 1) {
      if (nombre !== actual) {
        acciones[nombre].reset().play().crossFadeFrom(acciones[actual], 0.15);
        actual = nombre;
      }
      acciones[nombre].timeScale = ritmo;
      mezcla.update(dt);
    },
  };
}
