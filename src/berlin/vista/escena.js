// Junta todo lo que se ve de Berlín y lo pone al día con la partida.
import * as THREE from 'three';
import { MapControls } from 'three/addons/controls/MapControls.js';
import { Ambiente, Humo } from '../../vista/ambiente.js';
import { Calles } from '../../vista/calles.js';
import { Dedos } from '../../vista/dedos.js';
import { Edificios, ALTURA, vestir } from './edificios.js';
import { Calidad } from './calidad.js';
import { dentro, Terreno } from './terreno.js';
import { Frontera } from './frontera.js';
import { Hitos } from './hitos.js';
import { MONUMENTOS, sitio } from '../simulacion/monumentos.js';
import { TIPOS } from '../../simulacion/red.js';
import { Piezas } from '../../vista/geometria.js';
import { trazado } from './trazado.js';
import { Lineas } from './lineas.js';
import { Ruinas } from './ruinas.js';
import { Hierba } from './hierba.js';
import { realista } from '../../vista/detalle.js';
import { epoca, Vida } from './vida.js';
import { asfaltado, color, conNieve, nieve, otono, pelado } from './texturas.js';

const GRIS = { alto: new THREE.Color('#7f8d99'), bajo: new THREE.Color('#c0c4c4'), niebla: new THREE.Color('#aeb4b5'), sol: new THREE.Color('#f1ece2'), oro: new THREE.Color('#ffc07a'), calima: new THREE.Color('#e3cba6') };

export class Escena {
  constructor(lienzo, mapa, nivel = 'auto') {
    this.lienzo = lienzo; this.mapa = mapa; this.r = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, stencil: true, powerPreference: 'high-performance' }); this.r.shadowMap.enabled = true; this.r.shadowMap.autoUpdate = false; 
    // La sombra de un árbol cercano se dibuja con su forma sencilla: la silueta es la misma y cuesta mucho menos.
    const Z = this.r.shadowMap, dibuja = Z.render; Z.render = (...q) => { if (!Z.needsUpdate && !Z.autoUpdate) return; const l = []; this.escena.traverseVisible((o) => { const g = o.userData.sombra; if (g && g !== o.geometry) { l.push([o, o.geometry]); o.geometry = g; } }); dibuja.apply(Z, q); for (const [o, g] of l) o.geometry = g; };
    this.r.toneMapping = THREE.ACESFilmicToneMapping; this.r.toneMappingExposure = 1.22;
    this.escena = new THREE.Scene(); this.escena.fog = new THREE.Fog('#aeb4b5', 700, 5200); this.camara = new THREE.PerspectiveCamera(42, 1, 6, 12000); this.control = new MapControls(this.camara, lienzo); Object.assign(this.control, { minDistance: 70, maxDistance: 3400, maxPolarAngle: 1.36, dampingFactor: 0.12, enableDamping: true, zoomToCursor: true, screenSpacePanning: false }); this.dedos = new Dedos(this); this.irA(60, 20, 560, 1.05);
    const relleno = new THREE.HemisphereLight('#c9def5', '#8d8470', 1.3); this.sol = new THREE.DirectionalLight('#ffe9c4', 3); this.sol.castShadow = true; this.sol.shadow.normalBias = 0.9; this.sol.shadow.bias = -0.0004; this.escena.add(relleno, this.sol, this.sol.target);
    this.terreno = new Terreno(mapa); this.calles = new Calles(); conNieve(this.calles.liso, false, 'calle'); this.calles.liso.color.set('#c6c9cc'); this.edificios = new Edificios(); this.ruinas = new Ruinas(this.edificios); this.lineas = new Lineas(); this.frontera = new Frontera(mapa); this.hitos = new Hitos(mapa); this.vida = new Vida(); this.humo = new Humo(); this.hierba = new Hierba();
    this.escena.add(this.terreno.grupo, this.calles.grupo, this.edificios.grupo, this.frontera.grupo, this.hitos.grupo, this.vida.grupo, this.humo.malla, this.hierba.grupo, this.ruinas.grupo, this.lineas.grupo); this.ambiente = new Ambiente(this.escena, this.sol, relleno); this.ambiente.dura = 700; for (const o of this.escena.children) if (o.renderOrder === -9) o.visible = false;
    this.rayo = new THREE.Raycaster(); this.plano = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0); this.marcas = new THREE.Group(); this.escena.add(this.marcas); this.rayas = new THREE.Group(); this.escena.add(this.rayas); this.matRaya = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.55, depthTest: false, depthWrite: false }); this.nubla = 0.7; this.sombrear = true; this.foco = { x: 0, y: 0 }; this.dibujo = new Calidad(this); this.dibujo.elegir(nivel);
  }
  /** Lo que cambia en la escena con cada nivel de dibujo. */
  nivelado(n) { this.edificios.ver = n.ver; this.hierba.poner(...(n.hierba ?? [0, 0])); this.lienzo.style.filter = n.cine === 2 ? 'contrast(1.06) saturate(1.16)' : ''; if (this.P) this.replantar = 1; this.vida.cuanta = n.gente; if (this.P) this.vida.estado(this.P); this.escena.traverse((o) => { if (o.material) o.material.needsUpdate = true; }); this.sombrear = true; this.talla(); }
  talla() { const w = this.ancho = this.lienzo.clientWidth || innerWidth, h = this.largo = this.lienzo.clientHeight || innerHeight; this.vida.pantalla = h; this.dibujo.suelta(); this.r.setPixelRatio(this.dibujo.pixel()); this.r.setSize(w, h, false); this.humo.malla.material.uniforms.alto.value = h * this.r.getPixelRatio() * 1.3; this.camara.aspect = w / h; this.camara.fov = w < h ? 56 : 42; this.camara.updateProjectionMatrix(); }
  irA(x, y, d = this.distancia(), polar = 0.95, az = -0.42) { this.control.target.set(x, 0, -y); this.camara.position.set(x + d * Math.sin(polar) * Math.sin(az), d * Math.cos(polar), -y + d * Math.sin(polar) * Math.cos(az)); this.control.update(); }
  /** Lleva la cámara poco a poco a un sitio. */
  viaja(x, y, d = Math.min(this.distancia(), 420)) { this.viaje = { x, z: -y, d, t: 0 }; }
  distancia() { return this.camara.position.distanceTo(this.control.target); }
  punto(cx, cy) { const b = this.lienzo.getBoundingClientRect(), p = new THREE.Vector3(); this.rayo.setFromCamera(new THREE.Vector2(((cx - b.left) / b.width) * 2 - 1, 1 - ((cy - b.top) / b.height) * 2), this.camara); return this.rayo.ray.intersectPlane(this.plano, p) ? { x: p.x, y: -p.z } : null; }
  /** El solar que se toca: primero el edificio que hay delante, y si no, el suelo. */
  solar(cx, cy) {
    const s = this.punto(cx, cy); if (!s || !this.P) return null; const O = this.rayo.ray.origin, D = this.rayo.ray.direction, R = this.P.red; let mejor = null, lejos = Infinity;
    for (let h = 40; h >= 0; h -= 4) { if (D.y >= -0.02) break; const k = (h - O.y) / D.y; if (k < 0) continue; const x = O.x + D.x * k, y = -(O.z + D.z * k), p = R.parcelaEn(x, y); if (p && ALTURA(p) >= h && k < lejos) { mejor = p; lejos = k; break; } } return mejor ?? R.parcelaEn(s.x, s.y);
  }
  /** El monumento que se toca, en pie o vallado. */
  hito(cx, cy) { const s = this.punto(cx, cy); if (!s) return null; for (const k of Object.keys(MONUMENTOS)) { const h = sitio(this.mapa, k), g = (h[4] * Math.PI) / 180, x = s.x - h[0], y = s.y - h[1]; if (Math.abs(x * Math.cos(g) + y * Math.sin(g)) < h[2] / 2 + 5 && Math.abs(-x * Math.sin(g) + y * Math.cos(g)) < h[3] / 2 + 5) return k; } return null; }
  /** De las calles que se pueden abrir, la que está más cerca de donde se apunta. */
  calleEn(cx, cy, ids) { const s = this.punto(cx, cy), Z = trazado(this.mapa); let m = null, d = 16; if (s) for (const id of ids ?? []) { const t = Z.tramos.get(id), q = Z.proyectar(t, s.x, s.y).d - TIPOS[t.tipo].medio; if (q < d) { d = q; m = id; } } return m; }
  /** Las calles que se pueden abrir, pintadas en el suelo: claras las que se pueden pagar, apagadas las que no. */
  fantasmas(lista, elegida = null) {
    for (const o of [...this.rayas.children]) { this.rayas.remove(o); o.geometry.dispose(); } this.calleVista = null; if (!lista.length) return; const Z = trazado(this.mapa), s = new Piezas();
    for (const { id, no } of lista) this.raya(s, Z.tramos.get(id), id === elegida ? '#ffffff' : no ? '#a0584a' : '#f2c64a', Z); const m = s.malla(this.matRaya); m.renderOrder = 5; m.frustumCulled = false; this.rayas.add(m);
  }
  raya(s, t, c, Z) { const A = Z.nodos.get(t.a), B = Z.nodos.get(t.b), ux = (B.x - A.x) / t.largo, uy = (B.y - A.y) / t.largo, m = TIPOS[t.tipo].medio, q = (a, b, l0, l1) => s.tinte(c).cuadro([A.x + ux * a - uy * l0, A.y + uy * a + ux * l0, 0.7], [A.x + ux * b - uy * l0, A.y + uy * b + ux * l0, 0.7], [A.x + ux * b - uy * l1, A.y + uy * b + ux * l1, 0.7], [A.x + ux * a - uy * l1, A.y + uy * a + ux * l1, 0.7], [0, 0, 1]); for (const l of [-m, m - 0.8]) q(0, t.largo, l, l + 0.8); for (let d = 4; d < t.largo - 6; d += 16) q(d, Math.min(d + 9, t.largo - 2), -0.7, 0.7); }
  /** Una calle a mano antes de pagarla: el ancho de verdad, sus cruces y, en rojo, lo que no se puede. */
  ensayoCalle(Q = null, desde = null) {
    for (const o of this.trazos ?? []) { this.escena.remove(o); o.geometry.dispose(); } this.trazos = []; if (!Q && !desde) return; const s = new Piezas(), corro = (q, R, c) => { for (let i = 0; i < 20; i++) { const a = (i / 20) * 6.2832, b = ((i + 1) / 20) * 6.2832, P = (u, r) => [q.x + Math.cos(u) * r, q.y + Math.sin(u) * r, 0.85]; s.tinte(c).cuadro(P(a, R - 1.1), P(a, R), P(b, R), P(b, R - 1.1), [0, 0, 1]); } };
    for (const t of Q?.trozos ?? []) { const Z = { nodos: new Map([[1, t.a], [2, t.b]]) }, c = t.motivo ? '#d2553f' : Q.no ? '#d9a04a' : '#ffffff'; this.raya(s, { a: 1, b: 2, largo: t.largo, tipo: t.tipo }, c, Z); if (!t.motivo) for (const l of [-1, 1]) { const ux = (t.b.x - t.a.x) / t.largo, uy = (t.b.y - t.a.y) / t.largo, w = (TIPOS[t.tipo].medio + 2) * l; for (let d = 13; d <= t.largo - 13; d += 26) { const P = (u, v) => [t.a.x + ux * (d + u) - uy * (w + v * l), t.a.y + uy * (d + u) + ux * (w + v * l), 0.6]; for (const [a, b] of [[[-12.6, 0], [12.6, 0.6]], [[-12.6, 25], [12.6, 25.6]], [[-12.6, 0], [-12, 25]], [[12, 0], [12.6, 25]]]) s.tinte('#e9dca8').cuadro(...(l > 0 ? [P(a[0], a[1]), P(b[0], a[1]), P(b[0], b[1]), P(a[0], b[1])] : [P(a[0], b[1]), P(b[0], b[1]), P(b[0], a[1]), P(a[0], a[1])]), [0, 0, 1]); } } }
    for (const q of [desde, ...(Q?.trozos ?? []).flatMap((t) => [t.a, t.b])]) if (q) corro(q, q.nodo || q.tramo || q.plan ? 6.5 : 4, q.nodo || q.tramo ? '#8fd06a' : q.plan ? '#f2c64a' : '#ffffff'); const m = s.malla(this.matRaya); m.renderOrder = 7; m.frustumCulled = false; this.escena.add(m); this.trazos.push(m);
  }
  /** La que está debajo del ratón, más viva y con sus solares. */
  fantasma(id) { if (this.calleVista) { this.rayas.remove(this.calleVista); this.calleVista.geometry.dispose(); this.calleVista = null; } if (!id) return; const Z = trazado(this.mapa), s = new Piezas(); this.raya(s, Z.tramos.get(id), '#ffffff', Z); s.tinte('#e9dca8'); for (const p of Z.deTramo.get(id)) { const c = Math.cos(p.r), q = Math.sin(p.r), P = (u, v) => [p.x + u * c - v * q, p.y + u * q + v * c, 0.6]; for (const [a, b] of [[[-12.6, -12.6], [12.6, -12]], [[-12.6, 12], [12.6, 12.6]], [[-12.6, -12], [-12, 12]], [[12, -12], [12.6, 12]]]) s.cuadro(P(a[0], a[1]), P(b[0], a[1]), P(b[0], b[1]), P(a[0], b[1]), [0, 0, 1]); } const m = this.calleVista = s.malla(this.matRaya); m.renderOrder = 6; m.frustumCulled = false; this.rayas.add(m); }

  empezar(P) {
    this.P = P; this.ruinas.clave = this.lineas.clave = ''; this.terreno.fase = ''; this.frontera.clave = ''; this.hitos.fase = ''; this.decada = null; this.edificios.lonas = ''; this.edificios.cerrado = undefined; this.fantasmas([]);
    this.edificios.zonas = (x, y) => this.terreno.parques.some((q) => dentro(q.a[0], x, y)) || Object.values(this.mapa.hitos).some((h) => Math.hypot(h[0] - x, h[1] - y) < Math.max(h[2], h[3]) * 0.72 + 12); this.callejero = -1; this.edificios.repartir(P); this.actualizar(P); this.terreno.plantar(P, this.calles.arboles, [], this.dibujo.a.plantas);
  }
  /** Cuando se abre una calle: asfalto, muelles, vías, solares nuevos y por dónde pasa la gente. */
  trazar(P) {
    const primera = this.callejero < 0; this.callejero = P.red.cambio; this.trazo = performance.now(); this.calles.rehacer(P.red); const ultima = [...P.red.tramos.values()].at(-1), puentes = [...P.red.tramos.values()].filter((t) => t.puente).length; if (primera) this.terreno.fuentes(P.red); void ultima;
    if (primera || puentes !== this.puentes) { this.puentes = puentes; this.terreno.orillas(P.red); } if (!primera) this.edificios.repartir(P, false); this.vias = ''; this.vida.poner(P, this.frontera); this.pintarCalles(1945.5 + P.mes / 12); this.replantar = 1; this.sombrear = true;
  }
  actualizar(P) {
    this.P = P; const a = 1945.5 + P.mes / 12, prisa = this.callejero < 0 || P.red.tramos.size < 60 || performance.now() - this.trazo > 4000; if (P.red.cambio !== this.callejero && prisa) this.trazar(P); const tranvia = [0, 1].map((l) => P.A[l].tranvia > 0 || (!!P.unida && P.A[1 - l].tranvia > 0)); if (this.vias !== `${tranvia}`) { this.vias = `${tranvia}`; this.terreno.rieles(P.red, tranvia); }
    if (this.ruinas.estado(P, (x, y) => this.taparon(x, y))) this.sombrear = true; if (this.lineas.estado(P, this.calles.arboles)) this.sombrear = true; this.vida.bocas = this.lineas.puestas; this.edificios.tiendas(P); this.edificios.cerrar(P, () => this.frontera.pegados(P)); this.terreno.crecer(P.unida ? P.unida.pob : P.lados[0].pob + P.lados[1].pob); if (this.terreno.pintar(P)) { this.vida.pista = this.terreno.pista; this.replantar = 1; } const dec = a < 1949 ? 0 : a < 1953 ? 1 : a < 1956 ? 2 : a < 1963 ? 3 : 4; if (dec !== this.decada) { this.pintarCalles(a); if (this.decada !== null) for (const k of this.edificios.lista.keys()) this.edificios.sucios.add(k); this.decada = dec; }
    if (Math.floor(a / 2) !== this.bienio) { this.bienio = Math.floor(a / 2); this.replantar = 1; } if (this.frontera.estado(P)) { this.sombrear = true; if (this.vida.trafico.coche) this.vida.trafico = []; } if (this.hitos.estado(P)) this.sombrear = true;
    for (const id of P.cambios) { const p = P.red.parcelas.get(id); if (p) this.edificios.ensuciar(p); } P.cambios.clear(); this.vida.estado(P); color.value = Math.max(0.5, Math.min(0.92, 0.5 + (a - 1947) * 0.022)); epoca.v = Math.max(0, Math.min(0.85, (a - 1949) / 18));
    const m = (P.mes + 6) % 12, frio = m < 2.6 || m > 11.2; nieve.meta = frio ? (Math.floor(P.mes / 12) % 3 === 2 && a > 1950 ? 0.22 : 0.56) : 0; pelado.meta = m < 3.2 || m > 10.6 ? 1 : m > 9.4 ? (m - 9.4) * 0.75 : m < 4.6 ? 0.6 - (m - 3.2) * 0.4 : 0; otono.meta = m > 8.4 && m < 11.2 ? Math.min(1, (m - 8.4) * 0.6) : 0; asfaltado.value = Math.max(0, Math.min(1, (a - 1952) / 10)); this.nublar = frio ? 0.86 : m > 4 && m < 9 ? 0.26 : 0.55; this.humoCasas = frio;
  }
  /** Las calles según la época: sin rayas en la posguerra (azul puro: el dibujo de la calle se lo salta) y con el verde apagado. */
  pintarCalles(a) { for (const m of this.calles.mallas) { const c = m.geometry.attributes.color, H = m.geometry.attributes.position, o = (m.userData.color ??= c.array.slice()); for (let i = 0; i < o.length; i += 3) { let [r, g, b] = [o[i], o[i + 1], o[i + 2]]; if (!m.userData.fino && g > r * 1.15 && g > b * 1.6) { const l = r * 0.4 + g * 0.45; [r, g, b] = a < 1949 ? [l * 0.62, l * 0.56, l * 0.4] : [l * 0.42, l * 0.55, l * 0.22]; } else if (a < 1954 && Math.min(r, g, b) > 0.6 && H.getY(i / 3) < 0.42) [r, g, b] = [0, 0, 1]; c.array[i] = r; c.array[i + 1] = g; c.array[i + 2] = b; } c.needsUpdate = true; } }
  /** Señales sobre los solares: lo pedido, lo permitido y lo que se está tocando. */
  marcar(lista) { for (const o of [...this.marcas.children]) { this.marcas.remove(o); o.geometry.dispose(); o.material.dispose(); } const C = new Map(); for (const m of lista) (C.get(m.c) ?? C.set(m.c, []).get(m.c)).push(m.p); const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);
    for (const [c, l] of C) { const g = new THREE.PlaneGeometry(25, 25); g.rotateX(-Math.PI / 2); const m = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.42, depthTest: false, depthWrite: false }), l.length); l.forEach((p, i) => { Q.setFromAxisAngle(Y, p.r); m.setMatrixAt(i, M.compose(new THREE.Vector3(p.x, 0.6, -p.y), Q, new THREE.Vector3(1, 1, 1))); }); m.renderOrder = 5; m.frustumCulled = false; this.marcas.add(m); } }
  /** El edificio que se va a poner, medio transparente, donde está el ratón. Rojo si no cabe. Sin nada, lo quita. */
  muestra(k, p, no, a = 1950) {
    const q = k && p ? `${k}${no ? 1 : 0}` : ''; if (this.previo && this.previo.clave !== q) { this.escena.remove(this.previo.g); this.previo.g.traverse((o) => o.geometry?.dispose()); this.previo = null; } if (!q) return;
    if (!this.previo) { const M = ((this.matMuestra ??= {})[+!!no] ??= this.edificios.velo(!!no)), g = this.edificios.maqueta({ k, l: this.P.lado, a }, a); vestir(g, M, 6); this.escena.add(g); this.previo = { clave: q, g }; }
    this.previo.g.position.set(p.x, 0.4, -p.y); this.previo.g.rotation.y = p.r;
  }
  elegir(p) { if (this.anillo) { this.escena.remove(this.anillo); this.anillo.geometry.dispose(); this.anillo = null; } if (!p) return; const s = new THREE.EdgesGeometry(new THREE.BoxGeometry(26, ALTURA(p), 26)); this.anillo = new THREE.LineSegments(s, this.matAnillo ??= new THREE.LineBasicMaterial({ color: '#ffdf8a', depthTest: false, transparent: true, opacity: 0.9 })); this.anillo.position.set(p.x, ALTURA(p) / 2, -p.y); this.anillo.rotation.y = p.r; this.anillo.renderOrder = 7; this.escena.add(this.anillo); }

  pintar(dt, corre = true) {
    const c = this.camara, t = this.control.target; if (this.viaje) { const v = this.viaje, k = 1 - Math.exp(-dt * 3.4), d = this.distancia(); v.t += dt; const dx = (v.x - t.x) * k, dz = (v.z - t.z) * k; t.x += dx; t.z += dz; c.position.x += dx; c.position.z += dz; const e = 1 + (v.d / d - 1) * k; c.position.set(t.x + (c.position.x - t.x) * e, c.position.y * e, t.z + (c.position.z - t.z) * e); if (v.t > 2.4 || this.dedos.d.size) this.viaje = null; }
    this.dedos.paso(dt); this.control.dampingFactor = 1 - Math.exp(-Math.max(0.004, dt) * 30); /* se para casi al soltar, igual a 30 que a 144 imágenes por segundo */ if (!this.dedos.d.size) this.control.update(); const [x0, y0, x1, y1] = this.mapa.limite, ox = t.x, oz = t.z; t.x = Math.max(x0, Math.min(x1, t.x)); t.z = Math.max(-y1, Math.min(-y0, t.z)); c.position.x += t.x - ox; c.position.z += t.z - oz; if (c.position.y < 6) c.position.y = 6;
    const dist = this.distancia(); this.foco.x = t.x; this.foco.y = -t.z; const va = Math.min(1, dt * 1.8); nieve.value += ((nieve.meta ?? 0) - nieve.value) * va; pelado.value += ((pelado.meta ?? 0) - pelado.value) * va; otono.value += ((otono.meta ?? 0) - otono.value) * va; this.nubla += ((this.nublar ?? 0.6) - this.nubla) * va; this.ambiente.mover(dt); this.agrisar(); this.escena.fog.near = 500 + dist * 0.8; this.escena.fog.far = 3600 + dist * 2;
    if (this.P) { if (this.edificios.poner(this.P, this.foco.x, this.foco.y, this.edificios.sucios.size > 40 ? 5 : 2)) this.sombrear = true; if (this.edificios.cambio && !this.edificios.sucios.size) { this.edificios.cambio = false; this.hierba.vaciar(); const h = this.edificios.humos(); this.humo.poner(h); if (this.edificios.arboles().length !== this.nar) this.replantar = 1; } if (this.replantar && !this.edificios.sucios.size) { this.replantar = 0; this.nar = this.edificios.arboles().length; this.terreno.plantar(this.P, this.calles.arboles, this.edificios.arboles(), this.dibujo.a.plantas); this.sombrear = true; } this.vida.mover(Math.min(dt, 0.1), this.foco, dist, corre, this.ambiente.reloj); }
    if (this.P && this.hierba.densa) this.hierba.mover(this.P, c.position, this.foco, dist, this.edificios, (x, y) => this.taparon(x, y));
    this.calles.noche(); if (this.calles.matCharco && this.P) this.calles.matCharco.uniforms.luz.value *= Math.min(1, 0.35 + this.P.mes / 110); // al principio casi no hay corriente para las farolas
    this.edificios.cerca(c.position); this.ruinas.cerca(c.position, this.dibujo.a.ver); this.lineas.cerca(c.position, dist); this.terreno.cerca(c.position, this.dibujo.a.ver); for (const m of this.calles.mallas) if (m.userData.fino) m.visible = Math.hypot(c.position.x - m.userData.fino[0], c.position.z - m.userData.fino[1]) < this.dibujo.a.ver * 1.1; this.frontera.mover(dist, !!this.P?.unida); this.sombras(dist); this.dibujo.pintar(dt);
  }
  /** El cielo de Berlín: el mismo día que en Valencia, pero con la tapa puesta. */
  /** Sitios donde no crece hierba: monumentos y patios con algo construido. */
  taparon(x, y) { return Object.values(this.mapa.hitos).some((h) => Math.hypot(h[0] - x, h[1] - y) < Math.max(h[2], h[3]) * 0.6 + 6); }
  agrisar() { const a = this.ambiente, k = this.nubla * (realista.pleno ? 0.45 : 1) * (1 - this.ambienteNoche()), f = this.escena.fog.color; a.u.alto.value.lerp(GRIS.alto, k * 0.85); a.u.bajo.value.lerp(GRIS.bajo, k * 0.8); f.lerp(GRIS.niebla, k * 0.8); if (realista.pleno) { const d = 1 - this.ambienteNoche(); this.sol.color.lerp(GRIS.oro, 0.62 * d * (1 - nieve.value)); a.u.bajo.value.lerp(GRIS.calima, 0.34 * d * (1 - nieve.value)); f.lerp(GRIS.calima, 0.4 * d * (1 - nieve.value)); this.sol.intensity *= 1.16; a.relleno.intensity *= 0.86; } else this.sol.color.lerp(GRIS.sol, k * 0.7); this.sol.intensity *= 1.12 - k * 0.42; a.relleno.intensity *= 0.9 + k * 0.4; }
  ambienteNoche() { return Math.min(1, Math.max(0, (0.3 - this.ambiente.u.alto.value.b) * 3)); }
  sombras(dist) { if (!this.dibujo.a.sombra) return; const t = this.control.target, R = Math.max(150, Math.min(1500, dist * 0.95)), s = this.sol, mov = !this.ult || Math.hypot(this.ult.x - t.x, this.ult.z - t.z) > R * 0.16 || Math.abs(this.ult.R - R) > R * 0.14 || this.ambiente.cambio, ya = performance.now(); if (!(mov || this.sombrear) || ya - (this.ultS ?? 0) < (this.dedos.d.size ? 260 : 110)) return; this.ultS = ya; this.sombrear = false; this.ambiente.cambio = false; this.ult = { x: t.x, z: t.z, R }; const d = this.ambiente.de.clone(); d.y *= 0.78; d.normalize(); s.target.position.set(t.x, 0, t.z); s.position.copy(s.target.position).addScaledVector(d, 2400); const k = s.shadow.camera; k.left = k.bottom = -R; k.right = k.top = R; k.near = 600; k.far = 4600; k.updateProjectionMatrix(); s.target.updateMatrixWorld(); this.r.shadowMap.needsUpdate = true; }
  /** Una foto de lo que se ve, para el periódico. */
  foto(gris = true) { this.r.setRenderTarget(null); const cam = this.camara, forma = cam.aspect; cam.aspect = 640 / 300; cam.updateProjectionMatrix(); this.r.render(this.escena, cam); cam.aspect = forma; cam.updateProjectionMatrix(); const c = document.createElement('canvas'), g = c.getContext('2d'), L = this.lienzo, W = c.width = 640, H = c.height = 300; if (gris) g.filter = 'grayscale(1) contrast(1.05) brightness(1.02)'; g.drawImage(L, 0, 0, W, H); g.filter = 'none'; if (gris) for (let i = 0; i < 2400; i++) { g.fillStyle = i % 2 ? '#ffffff18' : '#0000001c'; g.fillRect(Math.random() * W, Math.random() * H, 1.6, 1.6); } return c.toDataURL('image/jpeg', 0.78); }
}
