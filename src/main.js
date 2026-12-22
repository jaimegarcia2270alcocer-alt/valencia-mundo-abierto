import * as THREE from 'three';
import { crearCampus } from './campus.js';
import { crearAgua, crearArboles, crearEdificios, crearSuelo, REFLEJA } from './ciudad.js';
import { Coche } from './coche.js';
import { Mapa, SUELO } from './mapa.js';
import { cargarModelos, crearMobiliario, montarCoche, montarPersona } from './figuras.js';
import { crearMonumentos, PILONO } from './monumentos.js';
import { Persona } from './persona.js';
import { ZONAS } from './salida.js';
import { Sonido } from './sonido.js';
import { NOMBRES } from './upv.js';

const $ = (id) => document.getElementById(id);
const limitar = (v, a, b) => Math.min(b, Math.max(a, v));
const giroCorto = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const suave = (k, dt) => 1 - Math.exp(-k * dt);

const render = new THREE.WebGLRenderer({ canvas: $('juego'), antialias: true, powerPreference: 'high-performance' });
render.shadowMap.enabled = true;
render.shadowMap.type = THREE.PCFShadowMap;
render.toneMapping = THREE.ACESFilmicToneMapping;
render.toneMappingExposure = 0.92;
const escena = new THREE.Scene();
const camara = new THREE.PerspectiveCamera(62, 1, 0.3, 4000);
camara.layers.enable(REFLEJA);
const NIEBLA = new THREE.Fog('#cfe0ea', 450, 2100);
escena.fog = NIEBLA;

// Cielo de media tarde
const SOL = new THREE.Vector3(-0.62, 0.58, 0.52).normalize();
const cielo = new THREE.Mesh(new THREE.SphereGeometry(3500, 32, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { sol: { value: SOL } },
  vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `varying vec3 d; uniform vec3 sol;
    float a(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float r(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(a(i), a(i+vec2(1,0)), f.x), mix(a(i+vec2(0,1)), a(i+vec2(1,1)), f.x), f.y); }
    void main(){ vec3 v = normalize(d); float h = max(v.y, 0.);
      vec3 c = mix(vec3(.60,.76,.86), vec3(.05,.21,.55), pow(h, .5));
      c += vec3(1., .72, .4) * (pow(max(dot(v, sol), 0.), 10.) * .22 + pow(max(dot(v, sol), 0.), 900.) * 6.);
      vec2 p = v.xz / (v.y + .12) * 1.4; float n = r(p) * .5 + r(p * 2.1) * .3 + r(p * 4.7) * .2;
      c = mix(c, vec3(.98, .97, .95), smoothstep(.56, .86, n) * smoothstep(.03, .3, v.y) * .75);
      gl_FragColor = vec4(c, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
}));
cielo.layers.enable(REFLEJA);
cielo.frustumCulled = false;
escena.add(cielo);
const cielito = new THREE.HemisphereLight('#c9e2f5', '#8f7a58', 1.0);
const sol = new THREE.DirectionalLight('#ffdfb0', 3.6);
sol.castShadow = true;
sol.shadow.mapSize.set(2048, 2048);
Object.assign(sol.shadow.camera, { left: -110, right: 110, top: 110, bottom: -110, near: 10, far: 500 });
sol.shadow.bias = -0.0004;
sol.shadow.normalBias = 0.06;
cielito.layers.enable(REFLEJA);
sol.layers.enable(REFLEJA);
escena.add(cielito, sol, sol.target);

const teclas = new Set(), sonido = new Sonido(), pulsadas = [];
const palanca = { x: 0, y: 0 };
let zona, clave, mundo, soloCielo, mapa, dibujo, modelos, agua, persona, figura, vehiculo = null, vehiculos = [], aparcados = [], conDistancia = [];
let jugando = false, reloj = 0, giroCam = 0, alzaCam = 0.24, zoom = 1, quietoCam = 9, largoCam = 7;

async function cargarZona(nueva) {
  $('empezar').disabled = true;
  $('empezar').textContent = 'Cargando…';
  const [datos, m] = await Promise.all([
    fetch(`datos/${nueva}.json`).then((r) => { if (!r.ok) throw new Error(`mapa ${r.status}`); return r.json(); }),
    modelos ?? cargarModelos(),
  ]);
  zona = datos; modelos = m; clave = nueva;
  $('empezar').textContent = 'Levantando la ciudad…';
  await new Promise((r) => setTimeout(r, 30));
  vaciar();
  mapa = new Mapa(zona);
  if (zona.monumentos.palau) mapa.poste(PILONO.x, PILONO.y, 3, -6, 100);
  const suelo = crearSuelo(zona, mapa);
  dibujo = suelo.dibujo;
  agua = crearAgua(zona, NIEBLA, camara);
  const cosas = crearMobiliario(zona, mapa, modelos);
  aparcados = cosas.aparcados;
  mundo = new THREE.Group();
  escena.add(mundo);
  mundo.add(suelo.grupo, agua.grupo, crearCampus(zona, mapa), crearEdificios(zona), crearArboles(zona, mapa), crearMonumentos(zona, modelos), cosas.grupo);
  mundo.traverse((o) => { if (o.userData.lejos) conDistancia.push(o); });
  // luz del cielo para los reflejos de cristales y coches
  if (!soloCielo) {
    soloCielo = new THREE.Scene();
    soloCielo.add(cielo.clone());
    escena.environment = new THREE.PMREMGenerator(render).fromScene(soloCielo, 0, 1, 4000).texture;
    escena.environmentIntensity = 0.4;
    figura = montarPersona(modelos);
    escena.add(figura.grupo);
  }
  const { salida: SALIDA } = ZONAS[clave];
  persona = new Persona(mapa, SALIDA.x, SALIDA.y, SALIDA.rumbo);
  vehiculo = nuevoCoche(1, SALIDA.x, SALIDA.y, SALIDA.rumbo, 0);
  giroCam = SALIDA.rumbo;
  ajustar();
  $('empezar').textContent = 'Entrar en Valencia';
  $('empezar').disabled = false;
  $('empezar').focus();
}

/** Quita la zona anterior y libera su memoria. */
function vaciar() {
  conDistancia = []; vehiculos = []; vehiculo = null;
  if (!mundo) return;
  escena.remove(mundo);
  mundo.traverse((o) => {
    if (!o.isMesh || o.userData.compartido) return;
    o.geometry.dispose();
    o.dispose?.();
    for (const m of [o.material].flat()) {
      for (const v of Object.values(m)) if (v?.isTexture) v.dispose();
      for (const u of Object.values(m.uniforms ?? {})) if (u.value?.isTexture) u.value.dispose();
      m.dispose();
    }
  });
}

function nuevoCoche(tipo, x, y, rumbo, h) {
  const v = { coche: new Coche(mapa, x, y, rumbo), ...montarCoche(modelos, tipo), rodado: 0, inclina: new THREE.Vector2() };
  v.coche.colocar(x, y, rumbo, h);
  v.grupo.traverse((o) => { o.userData.compartido = true; });
  mundo.add(v.grupo);
  vehiculos.push(v);
  return v;
}

/** El coche más cercano al que se puede subir, a menos de 3,5 m. */
function cocheCerca() {
  let mejor = null, d = 3.5;
  for (const v of vehiculos) {
    const e = Math.hypot(v.coche.x - persona.x, v.coche.y - persona.y);
    if (e < d && Math.abs(v.coche.h - persona.h) < 2) { d = e; mejor = { v }; }
  }
  for (const a of aparcados) {
    const e = Math.hypot(a.x - persona.x, a.y - persona.y);
    if (!a.usado && e < d && Math.abs(a.h - persona.h) < 2) { d = e; mejor = { a }; }
  }
  return mejor;
}

function subirBajar() {
  if (vehiculo) {
    const c = vehiculo.coche;
    if (Math.abs(c.avance) > 6) return;
    c.vx = c.vy = 0;
    // por la izquierda si hay sitio; si no, por la derecha, detrás o delante
    const sitio = [[0, 1.9], [0, -1.9], [-3.4, 0], [3.4, 0]].map(([a, b]) => [
      c.x + Math.cos(c.rumbo) * a - Math.sin(c.rumbo) * b, c.y + Math.sin(c.rumbo) * a + Math.cos(c.rumbo) * b,
    ]).find(([x, y]) => !mapa.choques(x, y, 0.4, c.h + 0.4).length);
    if (!sitio) return;
    persona.colocar(...sitio, c.rumbo, c.h + 0.3);
    vehiculo = null;
  } else {
    const cerca = cocheCerca();
    if (!cerca) return;
    if (cerca.a) {
      const { a } = cerca;
      a.usado = a.obstaculo.fuera = true;
      a.quitar();
      vehiculo = nuevoCoche(a.modelo, a.x, a.y, a.rumbo, a.h);
    } else vehiculo = cerca.v;
    quietoCam = 9;
  }
}

function volver() {
  const quien = vehiculo?.coche ?? persona, calle = mapa.calleCerca(quien.x, quien.y);
  if (!calle) return;
  const rumbo = Math.cos(calle.rumbo - quien.rumbo) < 0 ? calle.rumbo + Math.PI : calle.rumbo;
  quien.colocar(calle.x, calle.y, rumbo, 0);
}

function leerMando() {
  const on = (...c) => (c.some((k) => teclas.has(k)) ? 1 : 0);
  let x = on('KeyD', 'ArrowRight') - on('KeyA', 'ArrowLeft') + palanca.x;
  let y = on('KeyW', 'ArrowUp') - on('KeyS', 'ArrowDown') + palanca.y;
  let gas = Math.max(0, y), freno = Math.max(0, -y), salta = on('Space'), corre = on('ShiftLeft', 'ShiftRight');
  const p = navigator.getGamepads?.().find((g) => g?.mapping === 'standard');
  if (p) {
    const eje = (i) => (Math.abs(p.axes[i]) > 0.15 ? p.axes[i] : 0), b = (i) => p.buttons[i].value;
    x += eje(0); y -= eje(1);
    gas = Math.max(gas, b(7)); freno = Math.max(freno, b(6)); salta ||= b(0); corre ||= b(1);
    if (eje(2) || eje(3)) { giroCam -= eje(2) * 0.045; alzaCam = limitar(alzaCam + eje(3) * 0.025, -0.15, 1.3); quietoCam = 0; }
    if (b(3) && !leerMando.y) pulsadas.push('KeyE');
    leerMando.y = b(3);
  }
  return { x: limitar(x, -1, 1), y: limitar(y, -1, 1), gas: Math.min(1, gas), freno: Math.min(1, freno), salta: !!salta, corre: !!corre };
}

const ejeY = new THREE.Vector3(0, 1, 0);
function moverMallas(dt, mando) {
  for (const v of vehiculos) {
    const c = v.coche;
    if (v !== vehiculo) {
      if (Math.abs(c.avance) < 0.05 && c.enSuelo && v.quieto) continue;
      c.mover(dt, { gas: 0, freno: 0, giro: 0, mano: true });
      v.quieto = true;
    } else v.quieto = false;
    const cos = Math.cos(c.rumbo), sen = Math.sin(c.rumbo);
    let cabeceo = 0, balanceo = 0;
    if (c.enSuelo) {
      const h = (a, b) => mapa.pisa(c.x + cos * a - sen * b, c.y + sen * a + cos * b, c.h + 0.4).h;
      const [d, t, i, r] = [h(1.3, 0), h(-1.3, 0), h(0, 0.8), h(0, -0.8)];
      cabeceo = Math.atan2(limitar(d - t, -1.5, 1.5), 2.6);
      balanceo = Math.atan2(limitar(i - r, -1, 1), 1.6);
    }
    v.inclina.x += (cabeceo - v.inclina.x) * suave(10, dt);
    v.inclina.y += (balanceo - v.inclina.y) * suave(10, dt);
    v.grupo.position.set(c.x, c.h + 0.02, -c.y);
    v.grupo.quaternion.setFromAxisAngle(ejeY, c.rumbo)
      .multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-v.inclina.y, 0, v.inclina.x)));
    v.rodado += (c.avance * dt) / 0.48;
    for (const r of v.ruedas) r.rotation.x = v.rodado;
    for (const r of v.delante) r.rotation.y = c.volante * 0.45;
  }
  figura.grupo.visible = !vehiculo;
  if (!vehiculo) {
    figura.grupo.position.set(persona.x, persona.h, -persona.y);
    figura.grupo.rotation.y = persona.rumbo;
    const v = persona.velocidad;
    if (!persona.enSuelo) figura.animar(dt, 'jump');
    else if (v > 4) figura.animar(dt, 'sprint', v / 6.5);
    else if (v > 0.3) figura.animar(dt, 'walk', v / 2);
    else figura.animar(dt, 'idle');
  } else figura.animar(dt, 'idle');
}

const mira = new THREE.Vector3();
function moverCamara(dt, deGolpe) {
  const q = vehiculo?.coche ?? persona, v = vehiculo ? Math.abs(q.avance) : 0;
  quietoCam += dt;
  if (vehiculo && quietoCam > 1.6 && v > 2) {
    giroCam += giroCorto(q.rumbo + (q.avance < -3 ? Math.PI : 0) - giroCam) * suave(3.2, dt);
    alzaCam += (0.24 - alzaCam) * suave(1.5, dt);
  }
  const alto = vehiculo ? 1.5 : 1.55, querido = (vehiculo ? 7.2 + v * 0.05 : 4.2) * zoom;
  const c = Math.cos(giroCam), s = Math.sin(giroCam), llano = Math.cos(alzaCam), sube = Math.sin(alzaCam);
  // si hay una pared en medio, la cámara se acerca
  let libre = querido;
  for (let d = 1.2; d < querido; d += 0.5) {
    const h = q.h + alto + sube * d;
    const x = q.x - c * llano * d, y = q.y - s * llano * d;
    if (mapa.choques(x, y, 0.25, h).some((k) => k.hondura > 0.02) || h < mapa.pisa(x, y, h).h + 0.25) { libre = Math.max(1, d - 0.4); break; }
  }
  largoCam += (libre - largoCam) * (libre < largoCam || deGolpe ? 1 : suave(3, dt));
  const objetivo = new THREE.Vector3(q.x, q.h + alto, -q.y);
  if (deGolpe || mira.distanceTo(objetivo) > 12) mira.copy(objetivo);
  mira.x = objetivo.x; mira.z = objetivo.z;
  mira.y += (objetivo.y - mira.y) * suave(9, dt);
  camara.position.set(mira.x - c * llano * largoCam, mira.y + sube * largoCam, mira.z + s * llano * largoCam);
  camara.lookAt(mira.x, mira.y + 0.25, mira.z);
  const angulo = 62 + limitar(v - 10, 0, 34) * 0.4;
  if (Math.abs(camara.fov - angulo) > 0.05) { camara.fov += (angulo - camara.fov) * suave(3, dt); camara.updateProjectionMatrix(); }
}

function edificioCerca(q) {
  let mejor = '', d = 28;
  for (const [codigo, , ...caras] of zona.rotulos) for (const [x, y] of caras) {
    const e = Math.hypot(x / 10 - q.x, y / 10 - q.y);
    if (e < d) { d = e; mejor = NOMBRES[codigo] ? `${codigo} · ${NOMBRES[codigo]}` : `Edificio ${codigo}`; }
  }
  return mejor;
}

function esculturaCerca(q) {
  const e = zona.esculturas.find(([x, y, t]) => t && Math.hypot(x / 10 - q.x, y / 10 - q.y) < 6);
  return e ? `Escultura: ${e[2]}` : '';
}

const plano = $('plano').getContext('2d');
let ultimoTexto = 0;
function pintarHud(q) {
  const T = 360, R = 210, { oeste, norte, este } = mapa.limite, k = dibujo.width / (este - oeste + 120);
  plano.save();
  plano.fillStyle = '#c9bda5';
  plano.fillRect(0, 0, T, T);
  plano.translate(T / 2, T / 2);
  plano.rotate(giroCam - Math.PI / 2);
  plano.scale(T / (2 * R), T / (2 * R));
  const lado = R * 1.45;
  plano.drawImage(dibujo, (q.x - lado - oeste + 60) * k, (norte + 60 - q.y - lado) * k, 2 * lado * k, 2 * lado * k, -lado, -lado, 2 * lado, 2 * lado);
  plano.restore();
  plano.save();
  plano.translate(T / 2, T / 2);
  plano.rotate(giroCam - q.rumbo);
  plano.fillStyle = '#e2351d'; plano.strokeStyle = '#fff'; plano.lineWidth = 4;
  plano.beginPath(); plano.moveTo(0, -20); plano.lineTo(14, 16); plano.lineTo(0, 8); plano.lineTo(-14, 16); plano.closePath();
  plano.stroke(); plano.fill();
  plano.restore();
  if (reloj - ultimoTexto < 0.25) return;
  ultimoTexto = reloj;
  const calle = mapa.calleCerca(q.x, q.y);
  const texto = calle && calle.distancia < 14 && q.h > -2 ? calle.nombre : q.h < -2 ? 'Jardí del Túria' : edificioCerca(q);
  if ($('calle').textContent !== texto) $('calle').textContent = texto;
  $('aviso').textContent = vehiculo ? (q.tipo === SUELO.AGUA ? 'Pulsa R para volver a la calle' : '') : cocheCerca() ? 'Pulsa E para subir al coche' : esculturaCerca(q);
  $('velocidad').hidden = !vehiculo;
}

const tiempos = [];
let resolucion = Math.min(devicePixelRatio, 2), midiendo = 0;
function ajustar() {
  render.setPixelRatio(resolucion);
  render.setSize(innerWidth, innerHeight, false);
  camara.aspect = innerWidth / innerHeight;
  camara.updateProjectionMatrix();
}

/** Baja la resolución si el ordenador no llega a 45 imágenes por segundo. */
function vigilarRitmo(dt) {
  tiempos.push(dt);
  if (tiempos.length < 90) return;
  const fps = 90 / tiempos.reduce((a, b) => a + b);
  tiempos.length = 0;
  if (midiendo++ > 0 && fps < 45 && resolucion > 0.7) { resolucion = Math.max(0.7, resolucion * 0.82); ajustar(); }
  if (vigilarRitmo.ver) {
    const i = render.info.render;
    $('datos').textContent = `${fps.toFixed(0)} fps\n${(i.triangles / 1e6).toFixed(2)} M triángulos\n${i.calls} dibujos\nresolución ×${resolucion.toFixed(2)}`;
  }
}

function paso(dt) {
  reloj += dt;
  const m = jugando ? leerMando() : { x: 0, y: 0, gas: 0, freno: 0 };
  for (const t of pulsadas.splice(0)) {
    if (!jugando) continue;
    if (t === 'KeyE') subirBajar();
    else if (t === 'KeyR') volver();
    else if (t === 'KeyM') sonido.alternar();
    else if (t === 'Escape') menu();
    else if (t === 'KeyF') { vigilarRitmo.ver = !vigilarRitmo.ver; $('datos').textContent = ''; }
  }
  if (vehiculo) {
    vehiculo.coche.mover(dt, { gas: m.gas, freno: m.freno, giro: -m.x, mano: m.salta });
    persona.x = vehiculo.coche.x; persona.y = vehiculo.coche.y;
    if (vehiculo.coche.golpe > 2) sonido.ruido(Math.min(0.9, vehiculo.coche.golpe / 14), 500, 0.25);
  } else {
    const c = Math.cos(giroCam), s = Math.sin(giroCam);
    persona.mover(dt, { x: c * m.y + s * m.x, y: s * m.y - c * m.x, correr: m.corre, saltar: m.salta });
  }
  sonido.mover(!!vehiculo && jugando, vehiculo?.coche.avance ?? 0, m.gas ?? 0, vehiculo?.coche.derrape ?? 0);
  moverMallas(dt, m);
}

function dibujar(dt) {
  const q = vehiculo?.coche ?? persona;
  if (jugando) moverCamara(dt, false);
  else {
    const a = reloj * 0.035 + 2.2; // vuelo de presentación
    const c = ZONAS[clave].centro;
    camara.position.set(c.x + Math.cos(a) * c.radio, c.alto, -c.y + Math.sin(a) * c.radio);
    camara.lookAt(c.x, 5, -c.y);
  }
  const foco = jugando ? q : { ...ZONAS[clave].centro, h: 0 };
  const rejilla = 220 / 2048 * 8;
  sol.target.position.set(Math.round(foco.x / rejilla) * rejilla, foco.h, -Math.round(foco.y / rejilla) * rejilla);
  sol.position.copy(sol.target.position).addScaledVector(SOL, 260);
  cielo.position.copy(camara.position);
  for (const o of conDistancia) {
    const e = o.boundingSphere;
    o.visible = Math.hypot(e.center.x - camara.position.x, e.center.z - camara.position.z) < o.userData.lejos + e.radius;
  }
  agua.mover(reloj);
  render.render(escena, camara);
  if (jugando) {
    pintarHud(q);
    if (vehiculo) $('velocidad').firstElementChild.textContent = Math.round(Math.abs(q.avance) * 3.6);
  }
}

let antes = 0;
function bucle(t) {
  const dt = Math.min(0.1, (t - antes) / 1000);
  antes = t;
  paso(dt);
  dibujar(dt);
  vigilarRitmo(dt);
}

addEventListener('resize', ajustar);
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (jugando && /^(Arrow|Space)/.test(e.code)) e.preventDefault();
  if (!e.repeat) pulsadas.push(e.code);
  teclas.add(e.code);
});
addEventListener('keyup', (e) => teclas.delete(e.code));
addEventListener('blur', () => teclas.clear());
const lona = $('juego');
lona.addEventListener('pointerdown', (e) => lona.setPointerCapture(e.pointerId));
lona.addEventListener('pointermove', (e) => {
  if (!lona.hasPointerCapture(e.pointerId)) return;
  giroCam -= e.movementX * 0.0055;
  alzaCam = limitar(alzaCam + e.movementY * 0.004, -0.15, 1.3);
  quietoCam = 0;
});
lona.addEventListener('wheel', (e) => { e.preventDefault(); zoom = limitar(zoom * Math.exp(e.deltaY * 0.001), 0.6, 3); }, { passive: false });

const base = $('palanca');
const moverPalanca = (e) => {
  if (!base.hasPointerCapture(e.pointerId)) return;
  const r = base.getBoundingClientRect();
  let x = (e.clientX - r.left - r.width / 2) / 50, y = (e.clientY - r.top - r.height / 2) / 50;
  const l = Math.max(1, Math.hypot(x, y));
  x /= l; y /= l;
  palanca.x = x; palanca.y = -y;
  base.firstElementChild.style.transform = `translate(${x * 40}px, ${y * 40}px)`;
};
base.addEventListener('pointerdown', (e) => { base.setPointerCapture(e.pointerId); moverPalanca(e); });
base.addEventListener('pointermove', moverPalanca);
for (const t of ['pointerup', 'pointercancel']) base.addEventListener(t, () => { palanca.x = palanca.y = 0; base.firstElementChild.style.transform = ''; });
for (const b of document.querySelectorAll('[data-tecla]')) {
  b.addEventListener('pointerdown', () => { teclas.add(b.dataset.tecla); pulsadas.push(b.dataset.tecla); });
  for (const t of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(t, () => teclas.delete(b.dataset.tecla));
}

$('empezar').addEventListener('click', () => {
  sonido.empezar();
  pulsadas.length = 0;
  jugando = true;
  $('inicio').hidden = true;
  $('hud').hidden = false;
  if (matchMedia('(pointer: coarse)').matches) { $('tactil').hidden = false; document.body.classList.add('tactil'); }
  moverCamara(0, true);
  document.activeElement.blur();
});

async function elegir(nueva) {
  const botones = [...document.querySelectorAll('[name=zona]')];
  for (const b of botones) b.disabled = true;
  try {
    await cargarZona(nueva);
    render.setAnimationLoop(bucle);
  } catch (e) {
    console.error(e);
    $('empezar').textContent = 'No se ha podido cargar. Recarga la página.';
  }
  for (const b of botones) b.disabled = false;
}
for (const b of document.querySelectorAll('[name=zona]')) b.addEventListener('change', () => elegir(b.value));
elegir(document.querySelector('[name=zona]:checked').value);

function menu() {
  jugando = false;
  $('inicio').hidden = false;
  $('hud').hidden = $('tactil').hidden = true;
  $('empezar').focus();
}

// Para las capturas y pruebas automáticas (?prueba)
if (new URLSearchParams(location.search).has('prueba')) {
  window.prueba = {
    parar: () => render.setAnimationLoop(null), paso, dibujar, teclas, pulsadas, camara, render, escena, sonido,
    get estado() { const q = vehiculo?.coche ?? persona; return { enCoche: !!vehiculo, x: q.x, y: q.y, h: q.h, rumbo: q.rumbo, v: vehiculo ? q.avance : q.velocidad, golpe: q.golpe }; },
    ir(x, y, rumbo, h = 0) { (vehiculo?.coche ?? persona).colocar(x, y, rumbo, h); giroCam = rumbo; quietoCam = 9; moverCamara(0, true); },
    ver(ojo, a) { camara.position.set(ojo[0], ojo[2], -ojo[1]); camara.lookAt(a[0], a[2], -a[1]); cielo.position.copy(camara.position); sol.target.position.set(a[0], 0, -a[1]); sol.position.copy(sol.target.position).addScaledVector(SOL, 260); render.render(escena, camara); },
    get aparcados() { return aparcados; },
  };
}
