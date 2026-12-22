// Une todo lo que se ve: cámara, luz y las piezas de la ciudad.
import * as THREE from 'three';
import { MapControls } from 'three/addons/controls/MapControls.js';
import { Terreno } from './terreno.js';
import { Calles } from './calles.js';
import { Edificios, relleno } from './edificios.js';
import { Monumentos } from './monumentos.js';
import { Coches } from './coches.js';
import { Piezas } from './geometria.js';
import { FONDO, FONDO_HUERTA, FRENTE, TIPOS } from '../simulacion/red.js';

export class Escena {
  constructor(lienzo, mapa, modelos) {
    this.lienzo = lienzo; this.mapa = mapa;
    this.r = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' });
    this.r.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    this.r.shadowMap.enabled = true;
    this.r.toneMapping = THREE.ACESFilmicToneMapping; this.r.toneMappingExposure = 1.12;
    this.escena = new THREE.Scene();
    this.escena.background = new THREE.Color('#cfe0e4');
    this.escena.fog = new THREE.Fog('#d3e0df', 3500, 9500);
    this.camara = new THREE.PerspectiveCamera(42, 1, 8, 14000);
    this.control = new MapControls(this.camara, lienzo);
    Object.assign(this.control, { minDistance: 90, maxDistance: 5200, maxPolarAngle: 1.32, dampingFactor: 0.12, enableDamping: true, zoomToCursor: true, screenSpacePanning: false });
    this.irA(...mapa.casco.slice(0, 2), 900, 0.85);
    this.escena.add(new THREE.HemisphereLight('#dfeefa', '#b59a6a', 1.55));
    this.sol = new THREE.DirectionalLight('#fff0d2', 2.9);
    this.sol.castShadow = true; this.sol.shadow.mapSize.set(2048, 2048); this.sol.shadow.normalBias = 1.2; this.sol.shadow.bias = -0.0004;
    this.escena.add(this.sol, this.sol.target);
    this.terreno = new Terreno(mapa); this.calles = new Calles(); this.edificios = new Edificios(modelos); this.coches = new Coches(); this.monumentos = new Monumentos(mapa, modelos);
    this.escena.add(this.terreno.grupo, this.calles.grupo, this.edificios.grupo, this.coches.grupo, this.monumentos.grupo);
    this.guia = null; this.version = -1; this.hechos = '';
    this.rayo = new THREE.Raycaster(); this.plano = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    this.talla();
  }

  talla() {
    const w = this.lienzo.clientWidth || innerWidth, h = this.lienzo.clientHeight || innerHeight;
    this.r.setSize(w, h, false); this.camara.aspect = w / h; this.camara.fov = w < h ? 56 : 42; this.camara.updateProjectionMatrix();
  }

  irA(x, y, distancia = this.distancia(), polar = 0.9) {
    const az = -0.35, d = distancia;
    this.control.target.set(x, 0, -y);
    this.camara.position.set(x + d * Math.sin(polar) * Math.sin(az), d * Math.cos(polar), -y + d * Math.sin(polar) * Math.cos(az));
    this.control.update();
  }

  distancia() { return this.camara.position.distanceTo(this.control.target); }

  /** Punto del mapa bajo el ratón o el dedo. */
  punto(cx, cy) {
    const b = this.lienzo.getBoundingClientRect(), p = new THREE.Vector3();
    this.rayo.setFromCamera(new THREE.Vector2(((cx - b.left) / b.width) * 2 - 1, 1 - ((cy - b.top) / b.height) * 2), this.camara);
    return this.rayo.ray.intersectPlane(this.plano, p) ? { x: p.x, y: -p.z } : null;
  }

  /** Pone la escena al día con la partida. */
  actualizar(P, todo = false) {
    const h = P.hechos.join();
    this.monumentos.estado(P);
    if (todo || this.version !== P.red.cambio || this.hechos !== h) {
      this.version = P.red.cambio; this.hechos = h;
      this.calles.rehacer(P.red); this.terreno.estado(P.hechos);
      this.edificios.repartir(P.red, [...relleno(P.red), ...this.calles.arboles, ...this.terreno.arboles(P.hechos)]);
      this.coches.buses(P);
      if (todo) for (const k of [...this.edificios.lista.keys(), ...this.edificios.extra.keys()]) this.edificios.sucios.add(k);
    }
    for (const id of P.cambiadas) { const p = P.red.parcelas.get(id); if (p) this.edificios.ensuciar(p); }
    P.cambiadas.clear();
  }

  /** Dibuja la calle que se está trazando o la parcela señalada. */
  verGuia(e) {
    if (this.guia) { this.escena.remove(this.guia); this.guia.geometry.dispose(); this.guia.material.dispose(); this.guia = null; }
    if (!e) return;
    const s = new Piezas();
    s.tinte(e.color ?? (e.ok ? '#ffffff' : '#e0452f'));
    if (e.parcela) {
      const p = e.parcela, c = Math.cos(p.r), n = Math.sin(p.r), H = (p.f ? FONDO_HUERTA : FONDO) / 2, F = FRENTE / 2, q = (u, v) => [p.x + u * c - v * n, p.y + u * n + v * c, 1.2];
      s.cuadro(q(-F, -H), q(F, -H), q(F, H), q(-F, H), [0, 0, 1]);
    } else if (e.tramo) {
      const { a, b, medio } = e.tramo; this.tira(s, a, b, medio + 1);
    } else {
      if (e.b && e.largo > 1) this.tira(s, e.a, e.b, TIPOS[e.tipo].medio);
      for (const p of [e.a, e.b]) if (p) s.tapa([Array.from({ length: 20 }, (_, i) => [p.x + (p.nodo || p.tramo ? 13 : 9) * Math.cos(i / 3.183), p.y + (p.nodo || p.tramo ? 13 : 9) * Math.sin(i / 3.183)])], 1.4);
    }
    this.guia = s.malla(new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.65, side: THREE.DoubleSide, depthTest: false }));
    this.guia.renderOrder = 5;
    this.escena.add(this.guia);
  }

  tira(s, a, b, m) {
    const l = Math.hypot(b.x - a.x, b.y - a.y), nx = (-(b.y - a.y) / l) * m, ny = ((b.x - a.x) / l) * m;
    s.cuadro([a.x - nx, a.y - ny, 1.2], [b.x - nx, b.y - ny, 1.2], [b.x + nx, b.y + ny, 1.2], [a.x + nx, a.y + ny, 1.2], [0, 0, 1]);
  }

  pintar(P, dt, reloj, corre) {
    this.control.update();
    const t = this.control.target, [x0, y0, x1, y1] = this.mapa.limite, x = THREE.MathUtils.clamp(t.x, x0 + 200, x1 - 100), z = THREE.MathUtils.clamp(t.z, -y1 + 100, -y0 - 100);
    if (x !== t.x || z !== t.z || t.y) { this.camara.position.x += x - t.x; this.camara.position.z += z - t.z; this.camara.position.y -= t.y; t.set(x, 0, z); }
    const d = this.distancia(), s = THREE.MathUtils.clamp(d * 0.85, 160, 1500), c = this.sol.shadow.camera;
    if (Math.abs(c.right - s) > s * 0.12) { c.left = c.bottom = -s; c.right = c.top = s; c.near = 10; c.far = 5200; c.updateProjectionMatrix(); }
    const paso = (c.right * 2) / 1024, X = Math.round(t.x / paso) * paso, Z = Math.round(t.z / paso) * paso; // evita que tiemblen las sombras
    this.sol.target.position.set(X, 0, Z); this.sol.position.set(X - 1100, 1900, Z + 1000);
    this.edificios.poner({ x: t.x, y: -t.z }, this.edificios.sucios.size > 40 ? 6 : 2);
    this.edificios.detalle(d);
    this.terreno.mover(reloj);
    this.coches.mover(P, corre ? Math.min(dt, 0.1) : 0, d);
    this.r.render(this.escena, this.camara);
  }
}
