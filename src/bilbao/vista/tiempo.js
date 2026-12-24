// El tiempo que hace: sirimiri, aguacero y la bruma que se queda sobre la ría. Solo dibujo; las reglas no lo miran.
import * as THREE from 'three';
import { azar } from './taller.js';

/** 0 seco, .45 sirimiri, 1 lluvia. Es lo mismo que dice el reloj de arriba. */
export const LLUEVE = [1, 0, 0, .4, .5, 0];
export const cielo = (f) => (f.m * 5 + f.a) % 6;
export class Tiempo {
  constructor(L) {
    this.grupo = new THREE.Group(); this.fuerza = 0; this.u = { reloj: { value: 0 }, ojo: { value: new THREE.Vector3() }, k: { value: 0 } }; const N = 5200, p = new Float32Array(N * 6), q = new Float32Array(N * 2);
    for (let i = 0; i < N; i++) { const x = azar(i) * 160, y = azar(i * 1.7) * 90, z = azar(i * 2.3) * 160; p.set([x, y, z, x, y, z], i * 6); q.set([0, 1], i * 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('cola', new THREE.BufferAttribute(q, 1));
    this.gotas = new THREE.LineSegments(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: this.u, vertexShader: `attribute float cola; uniform float reloj, k; uniform vec3 ojo; varying float v;
      void main() { vec3 p = position; float r = 34. + fract(p.x * 7.3) * 14.; p.y -= reloj * r; p.x += reloj * 5.; vec3 e = vec3(160., 90., 160.); p = mod(p - ojo + e * .5, e) - e * .5; p += cola * vec3(-.14, 1., 0.) * (.7 + k * 1.2); v = (1. - cola * .8) * smoothstep(80., 30., length(p.xz)); gl_Position = projectionMatrix * viewMatrix * vec4(p + ojo, 1.); }`,
      fragmentShader: 'uniform float k; varying float v; void main() { gl_FragColor = vec4(.80, .85, .90, v * .34 * min(1., k * 1.6)); }' })); this.gotas.frustumCulled = false; this.gotas.renderOrder = 8; this.gotas.visible = false; this.grupo.add(this.gotas);
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); for (let i = 0; i < 46; i++) { const u = 40 + azar(i * 3) * 176, w = 44 + azar(i * 5) * 44, r = 18 + azar(i * 7) * 34, d = x.createRadialGradient(u, w, 0, u, w, r); d.addColorStop(0, 'rgba(255,255,255,.13)'); d.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = d; x.fillRect(u - r, w - r, r * 2, r * 2); }
    this.niebla = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), color: '#dfe6e6', transparent: true, opacity: 0, depthWrite: false, fog: false }); this.bancos = []; const R = L.rutas.ria, n = 26; for (let i = 0; i < n; i++) { const a = R[Math.floor(((i + .5) / n) * (R.length - 1))], s = new THREE.Sprite(this.niebla), e = 120 + azar(i) * 110; s.scale.set(e, e * .2, 1); s.position.set(a[0], e * .1 + 1 + azar(i * 3) * 4 /* el borde de abajo, siempre sobre el agua */, -a[1]); s.userData = { x: a[0], z: -a[1], f: i * 1.7 }; this.bancos.push(s); this.grupo.add(s); }
  }
  /** f: fecha de la partida; fino: cuánto dibujo se puede gastar; hora clara u oscura en noche (0..1). */
  mover(dt, f, camara, fino, noche) {
    const c = cielo(f), k = LLUEVE[c]; this.fuerza += (k - this.fuerza) * Math.min(1, dt * .5); this.u.reloj.value = (this.u.reloj.value + dt) % 1000; this.u.k.value = this.fuerza; this.u.ojo.value.copy(camara.position); this.gotas.visible = this.fuerza > .05 && fino >= 0; this.gotas.geometry.setDrawRange(0, Math.round(5200 * Math.min(1, .3 + this.fuerza)) * 2);
    const meta = fino < 1 ? 0 : (f.m > 9 || f.m < 4 ? .62 : .26) * (.6 + this.fuerza * .5) * (fino > 1 ? 1 : .5) * (1 - noche * .75); this.niebla.opacity += (meta - this.niebla.opacity) * Math.min(1, dt); const v = this.niebla.opacity > .02; for (const s of this.bancos) { s.visible = v; const u = s.userData; s.position.x = u.x + Math.sin(this.u.reloj.value * .03 + u.f) * 26; }
  }
}
