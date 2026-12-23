// La cámara con los dedos: el mapa se queda pegado al dedo, sigue un poco al soltar y con dos dedos se mueve, se acerca y se gira a la vez.
import * as THREE from 'three';

const FRENO = 4.2, GIRO_MINIMO = 0.12, rayo = new THREE.Raycaster(), v2 = new THREE.Vector2();
const medio = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }), entre = (a, b) => Math.hypot(b.x - a.x, b.y - a.y), rumbo = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
const vuelta = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export class Dedos {
  constructor(vista) {
    this.v = vista; this.libre = true; this.d = new Map(); this.va = { x: 0, z: 0 }; this.zoom = null; this.toque = null; this.gesto = null;
    vista.control.touches = { ONE: -1, TWO: -1 }; // de los dedos se encarga esta clase; el ratón sigue como estaba
    const c = vista.lienzo, solo = (f) => (e) => { if (e.pointerType !== 'mouse') f(e); };
    c.addEventListener('pointerdown', solo((e) => this.baja(e)));
    addEventListener('pointermove', solo((e) => { const p = this.d.get(e.pointerId); if (p) { p.x = e.clientX; p.y = e.clientY; } }));
    for (const k of ['pointerup', 'pointercancel']) addEventListener(k, solo((e) => this.sube(e)));
  }

  /** Punto del suelo bajo el dedo. Si se apunta casi al horizonte, se queda en lo más lejano razonable. */
  suelo(p) {
    const { lienzo, camara } = this.v, b = lienzo.getBoundingClientRect(); camara.updateMatrixWorld();
    rayo.setFromCamera(v2.set(((p.x - b.left) / b.width) * 2 - 1, 1 - ((p.y - b.top) / b.height) * 2), camara);
    const { origin: o, direction: r } = rayo.ray, k = o.y / Math.max(0.13, -r.y); return { x: o.x + r.x * k, z: o.z + r.z * k };
  }

  baja(e) {
    const t = performance.now(), p = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t }; this.va = { x: 0, z: 0 }; this.zoom = null;
    this.d.set(e.pointerId, p); this.gesto = null;
    const u = this.toque; this.doble = this.d.size === 1 && this.libre && this.doblar !== false && u && t - u.t < 320 && entre(u, p) < 34 ? { y: p.y, g: this.suelo(p), d: this.v.distancia(), movido: false } : null; this.toque = null;
  }

  sube(e) {
    const p = this.d.get(e.pointerId); if (!p) return; this.d.delete(e.pointerId); this.gesto = null;
    if (this.d.size) { this.va = { x: 0, z: 0 }; return; }
    if (this.doble) { if (!this.doble.movido && e.type === 'pointerup') this.zoom = { g: this.doble.g, queda: 0.5 }; this.doble = null; this.va = { x: 0, z: 0 }; return; }
    const t = performance.now(); if (t - p.t < 260 && Math.hypot(p.x - p.x0, p.y - p.y0) < 10) this.toque = { x: p.x, y: p.y, t };
    if (t - (this.cuando ?? 0) > 90) this.va = { x: 0, z: 0 }; // si el dedo se paró antes de soltar, no hay inercia
  }

  mueve(x, z) { const { camara, control } = this.v; camara.position.x += x; camara.position.z += z; control.target.x += x; control.target.z += z; }

  acerca(g, k) {
    const { camara, control } = this.v, d = this.v.distancia(); k = Math.max(control.minDistance / d, Math.min(control.maxDistance / d, k));
    const c = camara.position, t = control.target; c.set(g.x + (c.x - g.x) * k, c.y * k, g.z + (c.z - g.z) * k); t.set(g.x + (t.x - g.x) * k, 0, g.z + (t.z - g.z) * k);
  }

  gira(g, a) { const { camara, control } = this.v, c = Math.cos(a), s = Math.sin(a); for (const p of [camara.position, control.target]) { const x = p.x - g.x, z = p.z - g.z; p.x = g.x + x * c - z * s; p.z = g.z + x * s + z * c; } }

  inclina(a) {
    const { camara, control } = this.v, o = camara.position.clone().sub(control.target), e = new THREE.Spherical().setFromVector3(o); e.phi = Math.max(0.05, Math.min(control.maxPolarAngle, e.phi + a));
    camara.position.copy(control.target).add(o.setFromSpherical(e));
  }

  /** Se llama en cada fotograma: así el movimiento va al ritmo de la pantalla y no al del dedo. */
  paso(dt) {
    const { camara, control } = this.v, l = [...this.d.values()];
    if (l.length === 1 && this.libre) {
      const p = l[0];
      if (this.doble) { const dy = p.y - this.doble.y; if (Math.abs(dy) > 8 || this.doble.movido) { this.doble.movido = true; this.acerca(this.doble.g, (this.doble.d * Math.exp(-dy / 170)) / this.v.distancia()); } }
      else if (this.gesto?.que === 'uno') {
        const q = this.suelo(p), x = this.gesto.g.x - q.x, z = this.gesto.g.z - q.z; this.mueve(x, z);
        if (Math.hypot(p.x - this.gesto.x, p.y - this.gesto.y) > 0.4) { const f = Math.min(1, dt * 18); this.va.x += (x / dt - this.va.x) * f; this.va.z += (z / dt - this.va.z) * f; this.cuando = performance.now(); this.gesto.x = p.x; this.gesto.y = p.y; }
      } else if (Math.hypot(p.x - p.x0, p.y - p.y0) > 7 || this.gesto === null && this.hubo) this.gesto = { que: 'uno', g: this.suelo(p), x: p.x, y: p.y };
    } else if (l.length >= 2) {
      const [a, b] = l, m = medio(a, b), L = entre(a, b), r = rumbo(a, b); let G = this.gesto;
      if (!G || G.que === 'uno') G = this.gesto = { que: 'dos', m, L, r, a: { ...a }, b: { ...b }, giro: 0, gira: false };
      if (G.que === 'dos' && !G.modo) { // dos dedos a la vez hacia arriba o abajo: inclinar. Con una herramienta en la mano, eso es mover
        const da = [a.x - G.a.x, a.y - G.a.y], db = [b.x - G.b.x, b.y - G.b.y]; if (Math.hypot(...da) + Math.hypot(...db) > 16) G.modo = this.libre && da[1] * db[1] > 0 && Math.min(Math.abs(da[1]), Math.abs(db[1])) > 2 * Math.max(Math.abs(da[0]), Math.abs(db[0])) && Math.abs(L - entre(G.a, G.b)) < 12 ? 'inclina' : 'mapa';
      }
      if (G.modo === 'inclina') this.inclina(-(m.y - G.m.y) * 0.0045);
      else if (G.modo) {
        // dos puntos del suelo cogidos con los dedos: la cámara se coloca para que sigan debajo
        G.ga ??= this.suelo(a); G.gb ??= this.suelo(b); let qa = this.suelo(a), qb = this.suelo(b); const plano = (p, q) => Math.hypot(q.x - p.x, q.z - p.z), guia = (p, q) => Math.atan2(q.z - p.z, q.x - p.x), centro = (p, q) => ({ x: (p.x + q.x) / 2, z: (p.z + q.z) / 2 });
        G.giro += vuelta(r - G.r); if (!G.gira && Math.abs(G.giro) > GIRO_MINIMO) { G.gira = true; G.ga = qa; G.gb = qb; } // un giro pequeño es pulso, no intención
        const o = centro(qa, qb); if (G.gira) this.gira(o, vuelta(guia(G.ga, G.gb) - guia(qa, qb)));
        this.acerca(o, plano(G.ga, G.gb) / Math.max(1, plano(qa, qb))); qa = this.suelo(a); qb = this.suelo(b); const c = centro(qa, qb), d = centro(G.ga, G.gb); this.mueve(d.x - c.x, d.z - c.z);
      }
      if (G.modo) G.m = m; G.r = r;
    } else {
      if (this.zoom) { const k = Math.min(this.zoom.queda, dt * 2.4 * (0.25 + this.zoom.queda)); this.acerca(this.zoom.g, 1 - k); this.zoom.queda -= k; if (this.zoom.queda < 0.004) this.zoom = null; }
      const w = Math.hypot(this.va.x, this.va.z); if (w > this.v.distancia() * 0.01) { const tope = this.v.distancia() * 3.2, k = w > tope ? tope / w : 1, f = Math.exp(-FRENO * dt); this.mueve(this.va.x * k * dt, this.va.z * k * dt); this.va.x *= f * k; this.va.z *= f * k; } else this.va = { x: 0, z: 0 };
    }
    this.hubo = l.length > 1 || (this.hubo && l.length === 1);
    camara.lookAt(control.target);
  }
}
