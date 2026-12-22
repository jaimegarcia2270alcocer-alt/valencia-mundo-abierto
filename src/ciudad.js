// Suelo, calles, puentes, agua, edificios y árboles.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { Piezas, aMundo, ordenar } from './geometria.js';
import { puntos } from './mapa.js';
import { ESTILOS } from './upv.js';
import { dibujarSuelo, fachadas } from './texturas.js';

export const REFLEJA = 1; // capa de lo que se ve reflejado en el agua
export const poligono = (p) => ordenar(p.map(puntos));
export const azarDe = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
const deCalle = (extra) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, ...extra });

/** Añade grano al material para que el suelo no se vea liso de cerca. */
function conGrano(material, fuerza) {
  material.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSitio;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSitio = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vSitio;
      float azar(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float ruido(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
        return mix(mix(azar(i), azar(i+vec2(1,0)), f.x), mix(azar(i+vec2(0,1)), azar(i+vec2(1,1)), f.x), f.y); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      { float lejos = smoothstep(120., 20., length(vViewPosition));
        float n = (ruido(vSitio.xz * .13) - .5) * .9 + (ruido(vSitio.xz * 1.7) - .5) * .5 + (ruido(vSitio.xz * 11.) - .5) * lejos;
        diffuseColor.rgb *= 1. + n * ${fuerza.toFixed(2)}; }`);
  };
  return material;
}

export function crearSuelo(zona, mapa) {
  const grupo = new THREE.Group();
  const { x: x0, y: y0, nx, ny, celda, hondo } = zona.relieve, B = 8;
  const { oeste, este, sur, norte } = mapa.limite, M = 60;
  const ancho = este - oeste + 2 * M, alto = norte - sur + 2 * M;
  const pos = [], uv = [], indice = [], vistos = new Map();
  const vertice = (i, j) => {
    i = Math.min(i, nx - 1); j = Math.min(j, ny - 1);
    const clave = j * nx + i;
    if (!vistos.has(clave)) {
      const x = x0 + i * celda, y = y0 + j * celda;
      vistos.set(clave, pos.length / 3);
      pos.push(x, (-hondo * mapa.alturas[clave]) / 250, -y);
      uv.push((x - oeste + M) / ancho, (y - sur + M) / alto);
    }
    return vistos.get(clave);
  };
  const cuadro = (i, j, n) => {
    const a = vertice(i, j), b = vertice(i + n, j), c = vertice(i + n, j + n), d = vertice(i, j + n);
    indice.push(a, b, c, a, c, d);
  };
  for (let j = 0; j < ny - 1; j += B) for (let i = 0; i < nx - 1; i += B) {
    let plano = true;
    for (let q = j; q <= Math.min(j + B, ny - 1) && plano; q++) for (let p = i; p <= Math.min(i + B, nx - 1); p++) {
      if (mapa.alturas[q * nx + p]) { plano = false; break; }
    }
    if (plano) cuadro(i, j, B);
    else for (let q = j; q < Math.min(j + B, ny - 1); q++) for (let p = i; p < Math.min(i + B, nx - 1); p++) cuadro(p, q, 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(indice);
  g.computeVertexNormals();
  const dibujo = dibujarSuelo(zona, 4096);
  const textura = new THREE.CanvasTexture(dibujo);
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.anisotropy = 8;
  grupo.add(new THREE.Mesh(g, conGrano(new THREE.MeshStandardMaterial({ map: textura, roughness: 1 }), 0.28)));

  // campo alrededor, para que el mundo no acabe en un borde
  const lejos = new Piezas().tinte('#9aa06a'), F = 3000;
  const marco = [[oeste - M, sur - M], [este + M, sur - M], [este + M, norte + M], [oeste - M, norte + M]];
  lejos.tapa([[[-F, -F], [F, -F], [F, F], [-F, F]], [...marco].reverse()], -0.05);
  grupo.add(lejos.malla(deCalle()));

  const asfalto = new Piezas().tinte('#4d4e52');
  for (const p of zona.asfalto) asfalto.tapa(poligono(p), 0.03);
  grupo.add(asfalto.malla(conGrano(deCalle({ polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }), 0.22)));

  const aceras = new Piezas();
  for (const p of zona.aceras) {
    const q = poligono(p);
    aceras.tinte('#c2b9a9').tapa(q, 0.13);
    aceras.tinte('#a8a094').paredes(q, -0.05, 0.13);
  }
  grupo.add(aceras.malla(conGrano(deCalle(), 0.2)));

  const pintura = new Piezas().tinte('#e9e7df');
  const franja = (x, y, r, largo, grosor) => {
    const c = Math.cos(r), s = Math.sin(r), l = largo / 2, m = grosor / 2;
    const e = (a, b) => [x + c * a - s * b, y + s * a + c * b, 0.05];
    pintura.cuadro(e(-l, -m), e(l, -m), e(l, m), e(-l, m), [0, 0, 1]);
  };
  for (const linea of zona.marcas) {
    const p = puntos(linea);
    let falta = 2;
    for (let i = 1; i < p.length; i++) {
      const dx = p[i][0] - p[i - 1][0], dy = p[i][1] - p[i - 1][1], l = Math.hypot(dx, dy), r = Math.atan2(dy, dx);
      for (; falta < l; falta += 7) franja(p[i - 1][0] + (dx * falta) / l, p[i - 1][1] + (dy * falta) / l, r, 2.6, 0.14);
      falta -= l;
    }
  }
  for (const [x, y, grados, anchoVia] of zona.pasos) {
    const r = (grados * Math.PI) / 180, w = anchoVia / 10;
    for (let d = -w / 2 + 0.5; d <= w / 2 - 0.4; d += 1) franja(x / 10 - Math.sin(r) * d, y / 10 + Math.cos(r) * d, r, 3.2, 0.5);
  }
  grupo.add(pintura.malla(deCalle({ polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })));

  const puente = new Piezas();
  for (const p of zona.puentes) {
    const q = poligono(p);
    puente.tinte('#c2b9a9').tapa(q, 0.015);
    puente.tinte('#e6e4de').paredes(q, -1.1, 0.015);
    puente.tinte('#b9b6ae').tapa(q, -1.1, 1, true);
  }
  puente.tinte('#f2f0ea');
  for (const [a, b] of mapa.barandillas) {
    puente.barra([...a, 1.05], [...b, 1.05], 0.12);
    puente.barra([...a, 0.55], [...b, 0.55], 0.05);
    puente.barra([...a, 0], [...a, 1.05], 0.09);
  }
  grupo.add(puente.malla(deCalle({ roughness: 0.7 })));
  for (const m of grupo.children) m.receiveShadow = true;
  grupo.children.at(-1).castShadow = true;
  return { grupo, dibujo };
}

const AGUA = {
  name: 'Agua',
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, tiempo: { value: 0 },
    niebla: { value: new THREE.Color() }, cerca: { value: 500 }, lejos: { value: 2000 } },
  vertexShader: `uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vMundo;
    void main(){ vUv = textureMatrix * vec4(position, 1.); vMundo = (modelMatrix * vec4(position, 1.)).xyz;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
  fragmentShader: `uniform vec3 color, niebla; uniform sampler2D tDiffuse; uniform float tiempo, cerca, lejos;
    varying vec4 vUv; varying vec3 vMundo;
    void main(){ vec2 p = vMundo.xz;
      vec2 onda = vec2(sin(p.x*1.3 + p.y*.7 + tiempo*1.3) + sin(p.y*2.9 - tiempo*1.7), cos(p.y*1.1 - p.x*.5 + tiempo) + sin(p.x*3.1 + tiempo*2.));
      float d = length(cameraPosition - vMundo);
      vec3 reflejo = texture2D(tDiffuse, vUv.xy / vUv.w + onda * .0035 / (1. + d * .01)).rgb;
      float f = pow(1. - max(0., (cameraPosition.y - vMundo.y) / d), 3.);
      vec3 c = mix(color * (1. + .06 * onda.x), reflejo, .22 + .62 * f);
      gl_FragColor = vec4(mix(c, niebla, smoothstep(cerca, lejos, d)), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

export function crearAgua(zona, niebla, camara) {
  const grupo = new THREE.Group(), reflejos = [];
  const planos = new Map();
  for (const a of zona.agua) {
    const clave = a.y < -20 ? 'bajo' : 'alto';
    if (!planos.has(clave)) planos.set(clave, []);
    planos.get(clave).push(a);
  }
  for (const [clave, lista] of planos) {
    const h = clave === 'bajo' ? lista[0].y / 10 + 0.12 : 0.1;
    if (clave === 'bajo') {
      const formas = lista.map(({ p: [q] }) => {
        const [fuera, ...dentro] = poligono(q).map((r) => r.map(([x, y]) => new THREE.Vector2(x, y)));
        const s = new THREE.Shape(fuera);
        s.holes = dentro.map((d) => new THREE.Path(d));
        return s;
      });
      const agua = new Reflector(new THREE.ShapeGeometry(formas), {
        textureWidth: 1024, textureHeight: 1024, clipBias: 0.02, color: '#3aa7b8', shader: AGUA, multisample: 0,
      });
      agua.rotation.x = -Math.PI / 2;
      agua.position.y = h;
      agua.getReflectionCamera(camara).layers.set(REFLEJA);
      agua.material.uniforms.niebla.value = niebla.color;
      agua.material.uniforms.cerca.value = niebla.near;
      agua.material.uniforms.lejos.value = niebla.far;
      reflejos.push(agua);
      grupo.add(agua);
    } else {
      const p = new Piezas();
      for (const a of lista) for (const q of a.p) p.tinte(a.piscina ? '#4cc4dc' : '#3b8ea5').tapa(poligono(q), h);
      const m = p.malla(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.12, metalness: 0.1 }));
      m.receiveShadow = true;
      grupo.add(m);
    }
  }
  return { grupo, mover: (t) => reflejos.forEach((a) => { a.material.uniforms.tiempo.value = t; }) };
}

const PAREDES = {
  balcon: ['#efe0c4', '#f3ece0', '#e5c79c', '#e8b98f', '#f1d9b0', '#dcd3c4', '#e9c2a8'],
  ladrillo: ['#b9775a', '#c48a68', '#a9674e', '#cf9f7c'],
  moderna: ['#f6f4ef', '#e8e6e0', '#d9dcdc', '#efe7da'],
  oficina: ['#dfe3e4', '#c9d0d3', '#e8e2d6'],
  nave: ['#cfd0cb', '#b9c1c4', '#d8cdb8'],
};
const HUECO = 3.3, PLANTA = 3.1, BAJO = 4;

export function crearEdificios(zona) {
  const grupo = new THREE.Group(), texturas = fachadas();
  const muros = Object.fromEntries(Object.keys(texturas).map((k) => [k, new Piezas()]));
  const techos = new Piezas();
  zona.edificios.forEach((e, n) => {
    if (e.m) return; // los monumentos van modelados aparte
    const base = e.b / 10, arriba = base + e.h / 10, abajo = base + (e.s ?? 0) / 10;
    const azar = azarDe(n + 1), alto = arriba - abajo;
    // los cubos que coronan la Ciudad Politécnica de la Innovación son de vidrio de colores
    const upv = e.t === 4 && (e.c === '8E' && e.s ? ['cristal', ['#5fa544', '#3c7fae', '#7bb23c'][Math.floor(azar * 3)]] : ESTILOS[e.c] ?? ['piedra', '#d9d1c1']);
    const estilo = upv ? upv[0] : e.t >= 2 ? 'nave' : e.t === 1 ? 'oficina' : alto < 5 ? 'nave'
      : azar < 0.45 ? 'balcon' : azar < 0.72 ? 'ladrillo' : 'moderna';
    const colores = PAREDES[estilo], color = e.t === 3 ? '#f1eee6' : upv ? (estilo === 'cristal' ? new THREE.Color(upv[1]).lerp(new THREE.Color('#ffffff'), 0.3) : upv[1]) : colores[Math.floor(azarDe(n + 77) * colores.length)];
    for (const p of e.p) {
      const q = poligono(p);
      const conBajo = !e.s && alto > 7 && estilo !== 'nave' && (!upv || estilo === 'vera' || estilo === 'biblioteca');
      const pie = conBajo ? abajo + BAJO : abajo - (e.s ? 0 : 0.3);
      const plantas = Math.max(1, Math.round((arriba - pie) / PLANTA)) / 4;
      const huecos = (l) => (l < 2 ? 0 : Math.max(1, Math.round(l / HUECO)) / 4);
      const salto = Math.floor(azar * 4) / 4;
      muros[estilo].tinte(color).paredes(q, pie, arriba, (l) => [salto, salto + huecos(l), 0, plantas]);
      if (conBajo) muros[upv ? 'porche' : 'bajos'].tinte(upv ? '#ffffff' : color).paredes(q, abajo - 0.3, pie, (l) => [salto, salto + huecos(l), salto, salto + 0.25]);
      const tejado = alto < 9 && !e.t ? ['#b0623f', '#a85a3a', '#bd7350'] : e.t ? ['#a79c8c', '#b8ada0', '#96897a'] : ['#a79c8c', '#b8ada0', '#96897a', '#b57e60'];
      techos.tinte(e.t === 3 ? '#dedad0' : upv ? (e.c === '9E' ? '#a85a3a' : ['#a9a397', '#b7b2a7', '#9c988f'][Math.floor(azar * 97) % 3]) : tejado[Math.floor(azar * 97) % tejado.length]).tapa(q, arriba);
      if (e.s) techos.tapa(q, abajo, 1, true);
    }
  });
  const poner = (piezas, material) => {
    if (!piezas.pos.length) return;
    const m = piezas.malla(material);
    m.castShadow = m.receiveShadow = true;
    m.layers.enable(REFLEJA);
    grupo.add(m);
  };
  for (const [k, p] of Object.entries(muros)) {
    poner(p, new THREE.MeshStandardMaterial({ vertexColors: true, map: texturas[k], ...(k === 'cristal' ? { roughness: 0.18, metalness: 0.1 } : { roughness: 0.85 }) }));
  }
  poner(techos, conGrano(deCalle(), 0.25));
  return grupo;
}

// ---- árboles ----

function tenir(g, color, claro = 0) {
  const c = new THREE.Color(color), n = g.attributes.position.count, col = new Float32Array(n * 3);
  g.computeBoundingBox();
  const { min, max } = g.boundingBox;
  for (let i = 0; i < n; i++) {
    const luz = 1 + claro * ((g.attributes.position.getY(i) - min.y) / (max.y - min.y || 1) - 0.5);
    col.set([c.r * luz, c.g * luz, c.b * luz], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.deleteAttribute('uv');
  return g.index ? g.toNonIndexed() : g;
}

const tronco = (alto, r0, r1, color) => tenir(new THREE.CylinderGeometry(r1, r0, alto, 5, 1, true).translate(0, alto / 2, 0), color);

function copa(x, y, z, rx, ry, color, semilla) {
  const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const k = 0.86 + 0.28 * azarDe(Math.round(p.getX(i) * 50) + Math.round(p.getY(i) * 50) * 7 + Math.round(p.getZ(i) * 50) * 13 + semilla);
    p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k);
  }
  g.scale(rx, ry, rx).translate(x, y, z);
  g.computeVertexNormals();
  return tenir(g, color, 0.55);
}

function palmera() {
  const partes = [tronco(7.6, 0.27, 0.17, '#8a7156')];
  const pos = [];
  for (let i = 0; i < 13; i++) {
    const a = i * 2.399, sube = i % 2 ? 1.5 : 0.5, largo = i % 2 ? 2.5 : 3.1, c = Math.cos(a), s = Math.sin(a);
    const eje = [0, 0.33, 0.68, 1].map((t) => [t * largo, 7.5 + sube * Math.sin(t * 2.2) - t * t * (i % 2 ? 1.6 : 2.6)]);
    const media = [0.12, 0.48, 0.42, 0.04];
    for (let k = 0; k < 3; k++) for (const lado of [-1, 1]) {
      const P = (q, w) => [c * eje[q][0] - s * w * media[q], eje[q][1] - Math.abs(w) * 0.16, s * eje[q][0] + c * w * media[q]];
      const v = [P(k, 0), P(k + 1, 0), P(k + 1, lado), P(k, lado)];
      for (const n of lado > 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) pos.push(...v[n]);
    }
  }
  const hojas = new THREE.BufferGeometry();
  hojas.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  hojas.computeVertexNormals();
  partes.push(tenir(hojas, '#5f8a3c', 0.5));
  return mergeGeometries(partes);
}

function naranjo() {
  const partes = [tronco(1.7, 0.12, 0.1, '#6d5540'), copa(0, 2.9, 0, 1.45, 1.4, '#3f7436', 3)];
  for (let i = 0; i < 12; i++) {
    const a = i * 2.4, h = -0.7 + (i / 11) * 1.3, r = Math.sqrt(1 - (h / 1.3) ** 2) * 1.42;
    partes.push(tenir(new THREE.OctahedronGeometry(0.12).translate(Math.cos(a) * r, 2.9 + h, Math.sin(a) * r), '#f08a1c'));
  }
  return mergeGeometries(partes);
}

const platano = () => mergeGeometries([tronco(4, 0.24, 0.16, '#9a8d78'),
  copa(0, 6.2, 0, 2.6, 2.5, '#6b9440', 11), copa(1.2, 5, 0.6, 1.6, 1.4, '#5d8638', 5)]);
const pino = () => mergeGeometries([tronco(6, 0.28, 0.18, '#7d5c44'),
  copa(0, 7.2, 0, 3.4, 1.5, '#47703a', 21), copa(-0.9, 6.3, 0.8, 1.9, 0.9, '#3e6534', 9)]);

const LADO = 180, LEJOS = 850;

/** Reparte copias de una pieza en cuadros de 180 m para no dibujar lo que no se ve. */
export function sembrar(grupo, geometria, material, sitios, lejos = LEJOS) {
  const cuadros = new Map();
  for (const s of sitios) {
    const k = `${Math.floor(s.x / LADO)},${Math.floor(s.y / LADO)}`;
    if (!cuadros.has(k)) cuadros.set(k, []);
    cuadros.get(k).push(s);
  }
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), e = new THREE.Vector3();
  for (const lista of cuadros.values()) {
    const malla = new THREE.InstancedMesh(geometria, material, lista.length);
    lista.forEach((s, i) => {
      e.setScalar(s.escala ?? 1);
      malla.setMatrixAt(i, m.compose(aMundo(s.x, s.y, s.h), q.setFromAxisAngle(Y, s.giro ?? 0), e));
      if (s.tono) malla.setColorAt(i, s.tono);
      s.quitar = () => { malla.setMatrixAt(i, new THREE.Matrix4().makeScale(0, 0, 0)); malla.instanceMatrix.needsUpdate = true; };
    });
    malla.computeBoundingSphere();
    malla.castShadow = malla.receiveShadow = true;
    malla.userData.lejos = lejos;
    grupo.add(malla);
  }
}

export function crearArboles(zona, mapa) {
  const grupo = new THREE.Group();
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide });
  const porTipo = [[], [], [], []];
  for (let i = 0; i < zona.arboles.length; i += 3) {
    const x = zona.arboles[i] / 10, y = zona.arboles[i + 1] / 10, a = azarDe(i), b = azarDe(i + 0.5);
    porTipo[zona.arboles[i + 2]].push({ x, y, h: mapa.relieveEn(x, y), giro: a * 6.3, escala: 0.78 + b * 0.45,
      tono: new THREE.Color().setScalar(0.85 + a * 0.3) });
  }
  [palmera(), naranjo(), platano(), pino()].forEach((g, t) => sembrar(grupo, g, material, porTipo[t]));
  return grupo;
}
