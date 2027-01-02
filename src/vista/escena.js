// Une todo lo que se ve: cámara, luz y las piezas de la ciudad.
import { pasosNivel } from '../simulacion/vias.js';
import { cruzaTranvia } from '../simulacion/rotondas.js';
import { Tendido } from './tendido.js';
import { MAGNATES } from '../simulacion/magnates.js';
import * as THREE from 'three';
import { MapControls } from 'three/addons/controls/MapControls.js';
import { tierra } from '../simulacion/comercio.js';
import { Terreno } from './terreno.js';
import { Calles } from './calles.js';
import { alturaEn } from '../simulacion/niveles.js';
import { altura, arboleda, Edificios, sitiosChabolas } from './edificios.js';
import { Monumentos } from './monumentos.js';
import { Murallas } from './murallas.js';
import { Vida } from './vida.js';
import { Escenas } from './escenas.js';
import { Ambiente, Humo } from './ambiente.js';
import { Calidad, LUZ } from './calidad.js';
import { noche as NOCHE, reloj as RELOJ, sembrarArroz } from './detalle.js';
import { Grandes } from './grandes.js';
import { Lago } from './lago.js';
import { Hierba, Huerta } from './huerta.js';
import { signo } from './sirenas.js';
import { Coches } from './coches.js';
import { Transportes } from './vias.js';
import { curva } from '../simulacion/vias.js';
import { Dedos } from './dedos.js';
import { relieve } from '../simulacion/agua.js';
import { Riada } from './riada.js';
import { Marcha } from './marcha.js';
import { CUADRO } from '../simulacion/distritos.js';
import { Piezas } from './geometria.js';
import { BLOQUE, FONDO, FONDO_HUERTA, FRENTE, TIPOS, ZONA } from '../simulacion/red.js';
import { faltaRed, llega } from '../simulacion/redes.js';

/** Dibujo redondo que flota sobre un edificio al que le falta algo. */
export class Escena {
  constructor(lienzo, mapa, modelos) {
    this.lienzo = lienzo; this.mapa = mapa; this.modelosPino = modelos;
    this.r = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, stencil: true, powerPreference: 'high-performance' });
    this.r.shadowMap.enabled = true; this.r.shadowMap.autoUpdate = false; this.sombrear = true; // las sombras solo se rehacen cuando algo cambia
    this.r.toneMapping = THREE.ACESFilmicToneMapping; this.r.toneMappingExposure = 1.12;
    this.escena = new THREE.Scene();
    this.escena.fog = new THREE.Fog('#ccdae0', 1800, 10500);
    this.camara = new THREE.PerspectiveCamera(42, 1, 8, 14000);
    this.control = new MapControls(this.camara, lienzo);
    Object.assign(this.control, { minDistance: 90, maxDistance: 5200, maxPolarAngle: 1.32, dampingFactor: 0.12, enableDamping: true, zoomToCursor: true, screenSpacePanning: false });
    this.dedos = new Dedos(this); this.irA(...mapa.casco.slice(0, 2), 900, 0.85);
    const relleno = new THREE.HemisphereLight('#c9def5', '#a08a63', 1.35); this.escena.add(relleno);
    this.sol = new THREE.DirectionalLight('#ffe9c4', 3.3);
    this.sol.castShadow = true; this.sol.shadow.normalBias = 1.2; this.sol.shadow.bias = -0.0004;
    this.escena.add(this.sol, this.sol.target);
    this.terreno = new Terreno(mapa); this.calles = new Calles(); this.edificios = new Edificios(modelos); this.coches = new Coches(); this.vida = new Vida(); this.escenas = new Escenas(); this.murallas = new Murallas(); this.monumentos = new Monumentos(mapa, modelos);
    this.escena.add(this.terreno.grupo, this.calles.grupo, this.edificios.grupo, this.coches.grupo, this.vida.grupo, this.escenas.grupo, this.escenas.castillo.malla, this.murallas.grupo, this.monumentos.grupo);
    this.huerta = new Huerta(modelos['naranjo-lejos'], this.edificios.matArbol, mapa); this.humo = new Humo(); this.hierba = new Hierba(); this.escena.add(this.hierba.malla, this.huerta.grupo, this.humo.malla);
    this.transportes = new Transportes(modelos); this.marcha = new Marcha(); this.marcha.humo.malla.material.uniforms.alto = this.humo.malla.material.uniforms.alto; this.escena.add(this.transportes.grupo, this.marcha.grupo);
    this.riada = new Riada(this.terreno, this.calles.boca); this.tendido = new Tendido(this.escena); this.escena.add(this.riada.grupo);
    this.ambiente = new Ambiente(this.escena, this.sol, relleno);
    this.coches.sirenas.altura = altura;
    this.signos = { agua: signo('#1f7fc4', 'M48 18C40 34 30 44 30 56a18 18 0 0036 0C66 44 56 34 48 18z'), luz: signo('#d98a00', 'M54 14L28 52h16l-6 30 28-40H50z'), recado: signo('#a8572c', 'M42 20h12l-2 34h-8zM42 62h12v12H42z') };
    this.guia = null; this.version = -1; this.hechos = '';
    this.rayo = new THREE.Raycaster(); this.plano = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    // Las sombras se dibujan con los árboles sencillos: la silueta es la misma y cuesta mucho menos
    const S = this.r.shadowMap, dibuja = S.render; S.render = (...a) => {
      if (!S.needsUpdate && !S.autoUpdate) return; const l = []; this.escena.traverseVisible((o) => { const g = o.userData.sombra; if (g && g !== o.geometry) { l.push([o, o.geometry]); o.geometry = g; } });
      dibuja.apply(S, a); for (const [o, g] of l) o.geometry = g;
    };
    this.calidad = new Calidad(this); this.talla();
  }

  talla() {
    const w = this.lienzo.clientWidth || innerWidth, h = this.lienzo.clientHeight || innerHeight;
    this.calidad?.medir();
    this.r.setSize(w, h, false); this.humo.malla.material.uniforms.alto.value = h * (this.escala ?? this.r.getPixelRatio()) * 1.3; this.camara.aspect = w / h; this.camara.fov = w < h ? 56 : 42; this.camara.updateProjectionMatrix(); this.calidad?.talla(w, h);
  }

  irA(x, y, distancia = this.distancia(), polar = 0.9) {
    const az = -0.35, d = distancia;
    this.control.target.set(x, 0, -y);
    this.camara.position.set(x + d * Math.sin(polar) * Math.sin(az), d * Math.cos(polar), -y + d * Math.sin(polar) * Math.cos(az));
    this.control.update();
  }

  distancia() { return this.camara.position.distanceTo(this.control.target); }

  /** Árboles de hojas sueltas para el modo realista, también en la huerta. */
  frondoso(si) { const e = this.edificios, h = this.huerta.naranjos; e.frondoso(si); h.geometry = si ? e.hojas['naranjo-lejos'] : e.modelos['naranjo-lejos']; h.material = si ? e.matFronda : e.matArbol; const lej = this.huerta.lejanos; lej.geometry = si ? e.hojas['naranjo-mota'] : h.geometry; lej.material = h.material; h.userData.sombra = lej.geometry; this.huerta.hojas = [h.geometry, lej.geometry]; if (si) { this.huerta.linde.userData.sombra = e.hojas['arbol-mota']; this.huerta.linde.geometry = e.hojas['arbol-lejos']; this.huerta.linde.material = e.matFronda; } this.sombrear = true; }

  /** Una foto en sepia de lo que se ve ahora, para los sucesos. */
  foto() {
    this.calidad.dibujar(); const c = document.createElement('canvas'), g = c.getContext('2d'), L = this.lienzo, W = c.width = 720, H = c.height = 240, k = Math.max(W / L.width, H / L.height) * 1.25;
    g.filter = 'sepia(.85) contrast(1.15) brightness(1.02)'; g.drawImage(L, (W - L.width * k) / 2, (H - L.height * k) / 2, L.width * k, L.height * k); g.filter = 'none';
    for (let i = 0; i < 2600; i++) { g.fillStyle = i % 2 ? '#ffffff16' : '#00000022'; g.fillRect(Math.random() * W, Math.random() * H, 1.5, 1.5); }
    return c.toDataURL('image/jpeg', 0.8);
  }

  /** Punto del mapa bajo el ratón o el dedo. */
  /** Dónde cae en la pantalla un punto del suelo. */
  enPantalla(x, y) { const b = this.lienzo.getBoundingClientRect(), p = new THREE.Vector3(x, 0, -y); this.camara.updateMatrixWorld(); p.project(this.camara); return p.z > 1 ? null : [b.left + ((p.x + 1) / 2) * b.width, b.top + ((1 - p.y) / 2) * b.height]; }

  punto(cx, cy) {
    const b = this.lienzo.getBoundingClientRect(), p = new THREE.Vector3();
    this.rayo.setFromCamera(new THREE.Vector2(((cx - b.left) / b.width) * 2 - 1, 1 - ((cy - b.top) / b.height) * 2), this.camara);
    return this.rayo.ray.intersectPlane(this.plano, p) ? { x: p.x, y: -p.z } : null;
  }

  /** Pone la escena al día con la partida. */
  actualizar(P, todo = false) {
    const h = P.hechos.join() + Object.keys(P.grandes.obras);
    this.monumentos.estado(P);
    const ch = Math.min(70, Math.ceil((P.chabolas[0] + P.chabolas[1]) / 5));
    this.transportes.estado(P); const paradas = this.transportes.sitios ?? [], donde = paradas.map((q) => `${Math.round(q[0])},${Math.round(q[1])}`).join();
    if (todo || this.donde !== donde || this.version !== P.red.cambio || this.hechos !== h || Math.abs(ch - this.nch) > 1 || (!ch && this.nch)) {
      this.donde = donde; this.version = P.red.cambio; this.hechos = h; this.nch = ch;
      this.calles.rehacer(P.red, pasosNivel(P), Object.values(P.estaciones ?? {}).flat(), cruzaTranvia(P)); this.murallas.rehacer(P.red); this.terreno.estado(P.hechos);
      this.edificios.repartir(P.red, [...arboleda(P.red), ...sitiosChabolas(P.red, ch), ...this.calles.arboles.filter((a) => !paradas.some(([x, y, r]) => Math.hypot(a.x - x, a.y - y) < r)), ...this.murallas.arboles, ...this.terreno.arboles(P.hechos, P.red)]);
      this.coches.buses(P);
      if (todo) for (const k of [...this.edificios.lista.keys(), ...this.edificios.extra.keys()]) this.edificios.sucios.add(k);
    }
    this.edificios.rotulos = new Map(Object.entries(P.magnates).flatMap(([k, m]) => m.l.map((id) => [id, MAGNATES[k].color])));
    for (const id of P.cambiadas) { const p = P.red.parcelas.get(id); if (p) this.edificios.ensuciar(p); }
    P.cambiadas.clear(); this.sombrear = true;
    this.marcha.estado(P); this.riada.estado(P, relieve(P)); this.tendido.estado(P); if (!this.grandes) this.escena.add((this.grandes = new Grandes(this.mapa)).grupo); this.grandes.estado(P); this.lago ??= this.nuevoLago(P); this.lago.estado(P, this.terreno.lago); sembrarArroz(P.semana / 4);
    this.humo.poner([...P.red.parcelas.values()].filter((p) => p.n && !p.dano && (p.z === 3 || p.z === 5) && !(p.sv === 'caseta' && P.carbon.t <= 0)).flatMap((p) => this.edificios.bocas(p)));
  }

  quitarCapa(k) { const m = this[k]; if (m) { this.escena.remove(m); m.geometry.dispose(); m.material.dispose(); this[k] = null; } }

  /** Una señal en el sitio donde alguien ha pedido algo. */
  senalar(P) {
    const a = P.recados.act, k = a && P.tutorial >= 7 ? `${a.x},${a.y}` : ''; if (k === this.senalado) return; this.senalado = k; if (this.recado) { this.escena.remove(this.recado); this.recado.geometry.dispose(); this.recado = null; } if (!k) return;
    const p = P.red.parcelas.get(a.p), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([a.x, (p?.n && p.z !== ZONA.HUERTA ? altura(p) : 3) + 12, -a.y], 3)); this.recado = new THREE.Points(g, this.signos.recado); this.recado.renderOrder = 7; this.recado.frustumCulled = false; this.escena.add(this.recado);
  }

  /** Un dibujo sobre cada edificio al que no le llega bien el agua o la luz. */
  avisar(P) {
    for (const k of ['agua', 'luz']) {
      const mal = (p) => p.z && p.z !== ZONA.HUERTA && (p.n ? llega(P, p, k) < 0.97 : !p.obra && faltaRed(P, p) === k), L = [...P.red.parcelas.values()].filter(mal), lado = L.length > 400 ? 260 : L.length > 120 ? 130 : 60;
      const pos = [], sitios = new Set(); // un aviso por manzana: si falta en todas partes, no hace falta decirlo mil veces
      for (const p of L) {
        const c = `${Math.round(p.x / lado)},${Math.round(p.y / lado)}`; if (sitios.has(c)) continue; sitios.add(c); pos.push(p.x, (p.n ? altura(p) : 3) + 7, -p.y);
      }
      const m = this[`avisos_${k}`];
      if (m) { this.escena.remove(m); m.geometry.dispose(); this[`avisos_${k}`] = null; }
      if (!pos.length) continue;
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      const n = this[`avisos_${k}`] = new THREE.Points(g, this.signos[k]); n.renderOrder = 6; n.frustumCulled = false; this.escena.add(n);
    }
  }

  /** Tiñe el suelo según lo buena que es la tierra: verde para verdura, azul para arroz y naranja para naranjos. */
  verTierra(ver) {
    if (ver && !this.tierra) {
      const [x0, y0, x1, y1] = this.mapa.limite, W = 128, H = Math.round((W * (y1 - y0)) / (x1 - x0)), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = W; c.height = H; const d = g.createImageData(W, H);
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
        const x = x0 + ((i + 0.5) / W) * (x1 - x0), y = y1 - ((j + 0.5) / H) * (y1 - y0), v = [[tierra('hortaliza', x, y), 90, 220, 60], [tierra('arroz', x, y), 60, 160, 235], [tierra('naranja', x, y), 255, 140, 20]].sort((a, z) => z[0] - a[0])[0], k = (j * W + i) * 4;
        d.data[k] = v[1]; d.data[k + 1] = v[2]; d.data[k + 2] = v[3]; d.data[k + 3] = Math.max(0, v[0] - 1) * 270;
      }
      g.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
      this.tierra = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, y1 - y0).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
      this.tierra.position.set((x0 + x1) / 2, 0.6, -(y0 + y1) / 2); this.tierra.renderOrder = 2; this.escena.add(this.tierra);
    }
    if (this.tierra) this.tierra.visible = !!ver;
  }

  /** Los distritos, como manchas de color sobre el suelo. */
  verDistritos(P, ver) {
    this.quitarCapa('manchas'); if (!ver || !Object.keys(P.cuadros).length) return;
    const s = new Piezas(), color = new Map(P.distritos.map((d) => [d.id, d.color]));
    for (const [k, id] of Object.entries(P.cuadros)) { const [i, j] = k.split(',').map(Number), a = i * CUADRO, b = j * CUADRO; s.tinte(color.get(id) ?? '#ffffff').tapa([[[a, b], [a + CUADRO, b], [a + CUADRO, b + CUADRO], [a, b + CUADRO]]], 1.1); }
    this.manchas = s.malla(new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.42, depthTest: false, depthWrite: false })); this.manchas.renderOrder = 5; this.escena.add(this.manchas);
  }

  /** Tu terreno: una linde siempre visible y, al construir, sombra en lo que no es tuyo. */
  verTerreno(red, construir, venta) {
    for (const k of ['linde', 'sombra', 'venta']) this.quitarCapa(k);
    const [mx, my] = red.mapa.casco, B = BLOQUE, l = new Piezas(), [x0, y0, x1, y1] = red.mapa.limite;
    for (const k of red.terrenos) {
      const [i, j] = k.split(',').map(Number), x = mx + (i - 0.5) * B, y = my + (j - 0.5) * B;
      for (const [a, b, c, d, n] of [[x, y, x + B, y, [0, -1]], [x, y + B, x + B, y + B, [0, 1]], [x, y, x, y + B, [-1, 0]], [x + B, y, x + B, y + B, [1, 0]]]) {
        if (red.terrenos.has(`${i + n[0]},${j + n[1]}`)) continue;
        const L = Math.hypot(c - a, d - b), ux = (c - a) / L, uy = (d - b) / L;
        for (let s = 4; s < L; s += 18) { const p = [a + ux * s, b + uy * s], q = [a + ux * (s + 10), b + uy * (s + 10)]; l.tinte('#fdfcf7').cuadro([p[0] - uy * 1.5, p[1] - ux * 1.5, 0.7], [q[0] - uy * 1.5, q[1] - ux * 1.5, 0.7], [q[0] + uy * 1.5, q[1] + ux * 1.5, 0.7], [p[0] + uy * 1.5, p[1] + ux * 1.5, 0.7], [0, 0, 1]); }
      }
    }
    const pon = (s, k, op) => { if (!s.pos.length) return; this[k] = s.malla(new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide })); this[k].renderOrder = 2; this.escena.add(this[k]); };
    pon(l, 'linde', 0.8);
    if (!construir) return;
    const s = new Piezas(), v = new Piezas(), enVenta = venta ? red.enVenta() : new Set(), [i0, j0] = red.bloque(x0 + 1, y0 + 1), [i1, j1] = red.bloque(x1 - 1, y1 - 1);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
      const k = `${i},${j}`; if (red.terrenos.has(k)) continue;
      const x = Math.max(x0, mx + (i - 0.5) * B), y = Math.max(y0, my + (j - 0.5) * B), X = Math.min(x1, mx + (i + 0.5) * B), Y = Math.min(y1, my + (j + 0.5) * B);
      if (X <= x || Y <= y) continue;
      const d = enVenta.has(k) ? 8 : 0, z = enVenta.has(k) ? v : s;
      z.tinte(enVenta.has(k) ? '#f0b429' : '#16203c').cuadro([x + d, y + d, 1], [X - d, y + d, 1], [X - d, Y - d, 1], [x + d, Y - d, 1], [0, 0, 1]);
    }
    pon(s, 'sombra', 0.34); pon(v, 'venta', 0.4);
  }

  /** Dibuja la calle que se está trazando o la parcela señalada. */
  verGuia(e) {
    this.verFantasma(e?.edificio, e?.sitio, e?.mal); this.verMaqueta(e?.obra);
    if (this.guia) { this.escena.remove(this.guia); this.guia.geometry.dispose(); this.guia.material.dispose(); this.guia = null; }
    if (!e || (e.edificio && !e.parcela)) return;
    const s = new Piezas();
    s.tinte(e.color ?? (e.ok ? '#ffffff' : '#e0452f'));
    if (e.obra) { // el suelo que ocupa, la vía y por dónde entra la calle
      const { k, s: q, via, puerta } = e.obra, c = Math.cos(q.r), n = Math.sin(q.r), [a, b, d, f] = k === 'aeropuerto' ? [-826, 826, -96, 246] : k === 'parking' ? [-32, 32, -19, 19] : [-50, 50, -11, 26], z = (u, v) => [q.x + u * c - v * n, q.y + u * n + v * c, 0.9];
      s.tinte(e.ok ? '#5fd06a' : '#e0452f'); s.cuadro(z(a, d), z(b, d), z(b, f), z(a, f), [0, 0, 1]);
      if (via) { const l = curva(via); for (let i = 1; i < l.length; i++) this.tira(s, { x: l[i - 1][0], y: l[i - 1][1] }, { x: l[i][0], y: l[i][1] }, 5); }
      if (puerta) { s.tinte('#ffd873'); const g = k === 'aeropuerto' ? 26 : 9; s.tapa([Array.from({ length: 24 }, (_, i) => [puerta[0] + g * Math.cos(i / 3.82), puerta[1] + g * Math.sin(i / 3.82)])], 1.5); }
    } else if (e.parcela) {
      const p = e.parcela, c = Math.cos(p.r), n = Math.sin(p.r), H = (p.f ? FONDO_HUERTA : FONDO) / 2, F = FRENTE / 2, q = (u, v) => [p.x + u * c - v * n, p.y + u * n + v * c, 1.2];
      s.cuadro(q(-F, -H), q(F, -H), q(F, H), q(-F, H), [0, 0, 1]);
    } else if (e.casillas) { for (const [l, color] of e.casillas) { s.tinte(color); for (const [x, y] of l) s.cuadro([x - 19, y - 19, 1.7], [x + 19, y - 19, 1.7], [x + 19, y + 19, 1.7], [x - 19, y + 19, 1.7], [0, 0, 1]); }
    } else if (e.cable) { const c = e.cable; if (!c.a) return; let q = c.a; for (const p of [...c.postes, ...(c.b ? [c.b] : [])]) { s.tinte(c.ok ? '#f0b429' : '#c0341d'); this.tira(s, q, p, 3); s.tinte(p.mal ? '#e0452f' : '#ffffff'); s.tapa([Array.from({ length: 16 }, (_, i) => [p.x + 13 * Math.cos(i / 2.546), p.y + 13 * Math.sin(i / 2.546)])], 1.5); q = p; }
    } else if (e.cuadro) { const [x, y, L] = e.cuadro; s.cuadro([x, y, 1.6], [x + L, y, 1.6], [x + L, y + L, 1.6], [x, y + L, 1.6], [0, 0, 1]);
    } else if (e.muro) {
      for (const t of e.muro.trozos) { const c = Math.cos(t.r) * t.largo / 2, n = Math.sin(t.r) * t.largo / 2; this.tira(s, { x: t.x - c, y: t.y - n }, { x: t.x + c, y: t.y + n }, 9); }
    } else if (e.bloque) for (const [i, j] of e.bloques ?? [e.bloque]) {
      const x = this.mapa.casco[0] + (i - 0.5) * BLOQUE + 8, y = this.mapa.casco[1] + (j - 0.5) * BLOQUE + 8, L = BLOQUE - 16;
      s.cuadro([x, y, 1.6], [x + L, y, 1.6], [x + L, y + L, 1.6], [x, y + L, 1.6], [0, 0, 1]);
    } else if (e.partes) {
      e.partes.forEach((t) => { if (t.largo < 1) return; if (!t.perfil) return this.tira(s, t.a, t.b, TIPOS[e.tipo].medio); this.enAlto(s, t, TIPOS[e.tipo].medio, e.ok); });
      for (const p of e.puntos) s.tapa([Array.from({ length: 20 }, (_, i) => [p.x + 9 * Math.cos(i / 3.183), p.y + 9 * Math.sin(i / 3.183)])], 1.4);
    } else if (e.tramo) {
      const { a, b, medio } = e.tramo; this.tira(s, a, b, medio + 1);
    } else {
      if (e.b && e.largo > 1) this.tira(s, e.a, e.b, TIPOS[e.tipo].medio);
      for (const p of [e.a, e.b]) if (p) s.tapa([Array.from({ length: 20 }, (_, i) => { const r = e.radio || (p.nodo || p.tramo ? 13 : 9); return [p.x + r * Math.cos(i / 3.183), p.y + r * Math.sin(i / 3.183)]; })], 1.4);
    }
    for (const [a, b] of e.guias ?? []) { // líneas de ayuda, a trazos
      const l = Math.hypot(b.x - a.x, b.y - a.y), u = (d) => ({ x: a.x + ((b.x - a.x) * d) / l, y: a.y + ((b.y - a.y) * d) / l });
      s.tinte('#1c4fd0'); for (let d = 0; d < l; d += 16) this.tira(s, u(d), u(Math.min(l, d + 9)), 1.3);
    }
    this.guia = s.malla(new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.65, side: THREE.DoubleSide, depthTest: false }));
    this.guia.renderOrder = 5;
    this.escena.add(this.guia);
  }

  /** El aeropuerto, la estación o el aparcamiento en el sitio donde quedaría. */
  verMaqueta(o) {
    if (this.maqueta) { this.escena.remove(this.maqueta); this.maqueta = null; } if (!o) return;
    const T = this.transportes, M = (this.maquetas ??= {}); const g = (this.maqueta = M[o.k] ??= T.molde(o.k).malla(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, opacity: 0.92 })));
    g.material.color.set(o.ok ? '#ffffff' : '#ff8d7c'); g.position.set(o.s.x, 1, -o.s.y); g.rotation.y = o.s.r; g.renderOrder = 6; this.escena.add(g);
  }

  /** Enseña el edificio que se va a poner, en la parcela o suelto bajo el ratón. Sin nada, lo quita. */
  verFantasma(sv, sitio, mal) {
    if (this.previo) { this.escena.remove(this.previo, this.flecha); this.previo = null; }
    if (!sv) return;
    const g = this.previo = this.edificios.fantasma(sv, !!mal);
    g.position.set(sitio.x, 0.4, -sitio.y); g.rotation.y = sitio.r ?? 0; g.traverse((o) => { o.renderOrder = 6; }); this.escena.add(g); // encima de la marca de color
    g.userData.alto ??= new THREE.Box3().setFromObject(g).max.y; const f = this.flecha ??= new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.3, 4).rotateX(Math.PI).translate(0, 0.65, 0), new THREE.MeshBasicMaterial({ depthTest: false, transparent: true, toneMapped: false }));
    f.material.color.set(mal ? '#e0452f' : '#4fd65e'); f.renderOrder = 9; f.position.set(sitio.x, g.userData.alto, -sitio.y); this.escena.add(f); // la flecha se ve aunque haya una torre delante
  }

  /** Una calle que sube o baja: el puente a su altura, con pilares; el túnel, a trazos azules. */
  enAlto(s, t, m, ok) {
    const p = (d) => ({ x: t.a.x + ((t.b.x - t.a.x) * d) / t.largo, y: t.a.y + ((t.b.y - t.a.y) * d) / t.largo }), h = (d) => alturaEn(t.perfil, d), N = Math.ceil(t.largo / 8);
    for (let i = 0; i < N; i++) {
      const d0 = (i / N) * t.largo, d1 = ((i + 1) / N) * t.largo, a = p(d0), b = p(d1), z = h((d0 + d1) / 2), nx = (-(t.b.y - t.a.y) / t.largo) * m, ny = ((t.b.x - t.a.x) / t.largo) * m, H = (d) => Math.max(h(d), 0) + 1.2;
      if (z < -5 && i % 2) continue; s.tinte(!ok ? '#e0452f' : z < -0.5 ? '#6f9bff' : z > 0.5 ? '#ffd873' : '#ffffff');
      s.cuadro([a.x - nx, a.y - ny, H(d0)], [b.x - nx, b.y - ny, H(d1)], [b.x + nx, b.y + ny, H(d1)], [a.x + nx, a.y + ny, H(d0)], [0, 0, 1]); if (z > 5 && i % 3 === 0) s.barra([a.x, a.y, 0], [a.x, a.y, h(d0)], 1.6);
    }
  }

  tira(s, a, b, m) {
    const l = Math.hypot(b.x - a.x, b.y - a.y), nx = (-(b.y - a.y) / l) * m, ny = ((b.x - a.x) / l) * m;
    s.cuadro([a.x - nx, a.y - ny, 1.2], [b.x - nx, b.y - ny, 1.2], [b.x + nx, b.y + ny, 1.2], [a.x + nx, a.y + ny, 1.2], [0, 0, 1]);
  }

  nuevoLago(P) { const l = new Lago(this.mapa, P.red, this.modelosPino, this.edificios.matArbol); l.plantas = this.plantasLago ?? 1; this.escena.add(l.grupo); return l; }

  pintar(P, dt, reloj, corre) {
    if (this.dedos.d.size || this.dedos.zoom || this.dedos.va.x || this.dedos.va.z) this.dedos.paso(Math.max(0.004, dt));
    this.control.dampingFactor = 1 - Math.exp(-Math.max(0.004, dt) * 30); // con el ratón se para casi al soltar, igual a 30 que a 144 imágenes por segundo
    this.control.update();
    const t = this.control.target, [x0, y0, x1, y1] = this.mapa.limite, x = THREE.MathUtils.clamp(t.x, x0 + 200, x1 - 100), z = THREE.MathUtils.clamp(t.z, -y1 + 100, -y0 - 100);
    if (x !== t.x || z !== t.z || t.y) { this.camara.position.x += x - t.x; this.camara.position.z += z - t.z; this.camara.position.y -= t.y; t.set(x, 0, z); }
    const lejos = this.distancia(); this.escena.fog.near = Math.max(900, lejos * 1.1); this.escena.fog.far = Math.max(9000, lejos * 3.4);
    const d = lejos, s = THREE.MathUtils.clamp(d * 0.85, 160, 1500), c = this.sol.shadow.camera;
    if (Math.abs(c.right - s) > s * 0.12) { c.left = c.bottom = -s; c.right = c.top = s; c.near = 10; c.far = 5200; c.updateProjectionMatrix(); this.sombrear = true; }
    const paso = (c.right * 2) / 1024, X = Math.round(t.x / paso) * paso, Z = Math.round(t.z / paso) * paso; // evita que tiemblen las sombras
    this.ambiente.mover(corre || this.ambiente.modo !== 'ciclo' ? Math.min(dt, 0.1) : 0);
    const D = this.ambiente.de, ps = this.sol.target.position, movido = Math.hypot(ps.x - X, ps.z - Z); // la caja de sombras tiene margen: se mueve a saltos
    if (movido > c.right * 0.1 || this.ambiente.cambio) { this.sol.target.position.set(X, 0, Z); this.sol.position.set(X + D.x, D.y, Z + D.z); this.sombrear = true; this.ambiente.cambio = false; }
    if (this.huerta.mover(P.red, t.x, -t.z, d)) this.sombrear = true;
    if (this.lago?.mover(P, t.x, -t.z, corre ? Math.min(dt, 0.1) : 0, d, NOCHE.value)) this.sombrear = true;
    this.hierba.mover(P.red, t.x, -t.z, d, this.calidad.hierba);
    if (this.edificios.sucios.size) this.sombrear = true;
    this.edificios.poner({ x: t.x, y: -t.z }, this.edificios.sucios.size > 40 ? 6 : 2);
    if (this.previo) { const k = this.camara.position.distanceTo(this.flecha.position) * 0.045; this.flecha.scale.setScalar(k); this.flecha.position.y = this.previo.userData.alto + k * (0.25 + 0.15 * Math.sin(reloj * 4)); this.flecha.rotation.y = reloj; }
    this.edificios.detalle(this.camara.position); this.vida.mover(P, t.x, -t.z, corre ? Math.min(dt, 0.1) : 0, d, this.camara, this.ambiente.reloj, this.transportes.pasos.cierra); this.escenas.mover(P, t.x, -t.z, corre ? Math.min(dt, 0.1) : 0, d); this.escenas.castillo.mover(P, corre ? Math.min(dt, 0.1) : 0, NOCHE.value);
    RELOJ.value = reloj % 7200; this.calles.noche(); this.calles.detalle(this.camara.position, this.calidad.a.alcance); this.terreno.mover(reloj); this.calles.semaforos(reloj);
    for (const k of ['agua', 'luz']) if (this[`avisos_${k}`]) this[`avisos_${k}`].visible = d < 1700;
    this.transportes.mover(corre ? Math.min(dt, 0.1) : 0, d, reloj); this.marcha.mover(reloj, d);
    this.coches.alto = this.calidad.h * this.escala * 1.3; this.coches.mover(P, corre ? Math.min(dt, 0.1) : 0, d, this.ambiente.reloj, t.x, -t.z, reloj, this.transportes.pasos);
    const c2 = P.crecida, antes = this.riada.bajada; this.riada.pintar(P, c2, dt, this.camara, t, d); if (!!antes !== !!c2) { this.riada.estado(P, relieve(P)); this.sombrear = true; this.r.toneMappingExposure = LUZ[this.calidad.a.cine] * (c2 ? 0.7 : 1); }
    if (c2) this.coches.grupo.visible = this.vida.grupo.visible = this.escenas.grupo.visible = false; else if (antes) this.coches.grupo.visible = this.vida.grupo.visible = this.escenas.grupo.visible = true;
    if (this.sombrear) { this.r.shadowMap.needsUpdate = true; this.sombrear = false; }
    this.calidad.pintar(dt);
  }
}
