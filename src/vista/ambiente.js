// La luz del día y de la noche, el cielo con nubes, las montañas del fondo y el humo de las chimeneas.
import * as THREE from 'three';
import { cicloDe, horaDe } from './horas.js';
import { cielo as CIELO, noche, nubes, realista, reloj } from './detalle.js';

// cuatro momentos: sol, relleno, cielo alto, horizonte, niebla y desde dónde llega la luz
const MOMENTOS = {
  dia: { sol: '#fff0d2', fuerza: 3.5, arriba: '#c8d5e2', abajo: '#a89668', relleno: 1.45, alto: '#2f6fb4', bajo: '#b4d0de', niebla: '#bcd2de', de: [-1100, 1900, 1000], noche: 0 },
  tarde: { sol: '#ffc58a', fuerza: 3.6, arriba: '#b9c3e2', abajo: '#a08c72', relleno: 1.6, alto: '#3f5f96', bajo: '#f3bf90', niebla: '#e0bfa2', de: [-1750, 820, 520], noche: 0.18 },
  ocaso: { sol: '#ff8a4e', fuerza: 1.3, arriba: '#7d86bd', abajo: '#6d5a62', relleno: 0.95, alto: '#27305f', bajo: '#e08a6a', niebla: '#8f7c8e', de: [-1850, 560, 300], noche: 0.75 },
  noche: { sol: '#9db9ee', fuerza: 1.7, arriba: '#6f86c4', abajo: '#3d4362', relleno: 1.7, alto: '#070d22', bajo: '#24345a', niebla: '#1a2644', de: [900, 1700, 900], noche: 1 },
};
// recorrido de un día entero, desde las siete de la mañana
const DIA = [[7, 'ocaso'], [8.2, 'dia'], [18, 'dia'], [19.6, 'tarde'], [20.8, 'ocaso'], [21.8, 'noche'], [29.8, 'noche'], [31, 'ocaso']].map(([h, m]) => [h === 31 ? 1 : cicloDe(h % 24), m]);
for (const m of Object.values(MOMENTOS)) for (const k of ['sol', 'arriba', 'abajo', 'alto', 'bajo', 'niebla']) m[k] = new THREE.Color(m[k]);

export class Ambiente {
  constructor(escena, sol, relleno) {
    Object.assign(this, { escena, sol, relleno }); this.modo = 'ciclo'; this.dura = 1440; // segundos reales que dura un día
    this.hora = cicloDe(8); this.de = new THREE.Vector3(...MOMENTOS.dia.de);
    this.u = { alto: { value: new THREE.Color() }, bajo: { value: new THREE.Color() }, luz: { value: new THREE.Color() }, de: { value: new THREE.Vector3() }, reloj, noche };
    for (const k of ['alto', 'bajo', 'luz', 'de']) CIELO[k].value = this.u[k].value; // los cristales reflejan este mismo cielo
    this.cielo = new THREE.Mesh(new THREE.SphereGeometry(100, 32, 16), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false, uniforms: this.u,
      vertexShader: 'varying vec3 d; void main() { d = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }',
      fragmentShader: `varying vec3 d; uniform vec3 alto, bajo, luz, de; uniform float reloj, noche;
        float az(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
        float ru(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(az(i), az(i + vec2(1., 0.)), f.x), mix(az(i + vec2(0., 1.)), az(i + 1.), f.x), f.y); }
        void main() { vec3 n = normalize(d); float h = max(n.y, 0.), s = max(dot(n, normalize(de)), 0.);
          vec3 c = mix(bajo, alto, pow(h, .5)); c += luz * (pow(s, 9.) * .10 + pow(s, 220.) * .7);
          vec2 q = n.xz / (h + .09) * 1.1 + vec2(reloj * .004, 0.); float t = ru(q) * .52 + ru(q * 2.1 + 4.) * .27 + ru(q * 4.4) * .14 + ru(q * 9.) * .07;
          float nube = smoothstep(.5, .78, t) * smoothstep(.01, .12, h); c = mix(c, mix(bajo, vec3(1.), .55) * (1. - noche * .85) + luz * .12, nube * .8);
          c += noche * step(.9975, az(floor(n.xz / (h + .3) * 190.))) * smoothstep(.05, .3, h) * .7 * (1. - nube);
          gl_FragColor = vec4(c, 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }` }));
    this.cielo.frustumCulled = false; this.cielo.renderOrder = -10; escena.add(this.cielo, montes(this.u.bajo));
    this.poner(MOMENTOS.dia, MOMENTOS.dia, 0);
  }

  poner(a, b, k) {
    const c = (q, x) => x.copy(a[q]).lerp(b[q], k), n = (q) => a[q] + (b[q] - a[q]) * k;
    c('sol', this.sol.color); this.sol.intensity = n('fuerza'); c('arriba', this.relleno.color); c('abajo', this.relleno.groundColor); this.relleno.intensity = n('relleno');
    if (realista.si) { const no = n('noche'); this.sol.intensity *= 1.42 - 0.3 * no; this.relleno.intensity *= 0.8 + 0.14 * no; if (realista.pleno) { const q = +realista.pleno, m = (v) => 1 + (v - 1) * q; this.sol.intensity *= m(1.5 - 0.92 * no); this.relleno.intensity *= m(0.95 - 0.42 * no); this.sol.color.r *= m(1.04); this.sol.color.g *= m(0.90 + 0.10 * no); this.sol.color.b *= m(0.66 + 0.34 * no); this.relleno.color.r *= m(0.84 + 0.16 * no); this.relleno.color.g *= m(0.95 + 0.05 * no); this.relleno.color.b *= m(1.14 - 0.14 * no); } }
    c('alto', this.u.alto.value); c('bajo', this.u.bajo.value); c('sol', this.u.luz.value).multiplyScalar(1 - 0.8 * n('noche')); c('niebla', this.escena.fog.color);
    noche.value = n('noche'); nubes.value = 1 - noche.value * 0.8;
    // al anochecer el sol baja; la luna entra cuando ya no queda sol, para que las sombras no den un salto
    const lunaA = a === MOMENTOS.noche, lunaB = b === MOMENTOS.noche, d = new THREE.Vector3(...a.de), e = new THREE.Vector3(...b.de); if (realista.si) { const q = 0.66 - 0.30 * realista.pleno; d.y *= q; e.y *= q; } // sol más bajo: sombras más largas
    if (lunaA !== lunaB) { const f = lunaA ? 1 - k : k; if (f < 0.5) d.copy(lunaA ? e : d); else d.copy(lunaA ? d : e); this.sol.intensity *= Math.min(1, Math.abs(f - 0.5) * 2 + 0.05); } else d.lerp(e, k);
    if (d.angleTo(this.de) > 0.006) { this.de.copy(d); this.cambio = true; } this.u.de.value.copy(this.de);
  }

  mover(dt) {
    const suelta = this.fija == null && this.modo === 'ciclo', h = this.fija != null ? this.fija : suelta ? (this.hora = (this.hora + dt / this.dura) % 1) : cicloDe({ dia: 11, tarde: 19.6, noche: 23 }[this.modo]), i = Math.max(1, DIA.findIndex(([t]) => t >= h)), [a, A] = DIA[i - 1], [b, B] = DIA[i];
    this.reloj = suelta ? horaDe(h) : null; // con la luz fija no hay hora: siempre hay gente
    this.poner(MOMENTOS[A], MOMENTOS[B], A === B ? 0 : (h - a) / (b - a));
  }
}

/** Las sierras que cierran la huerta por el interior: Calderona al norte y las de Buñol y Corbera, en silueta azulada. */
function montes(bajo) {
  const pos = [], alt = [], N = 150, a0 = 1.35, a1 = 5.0; // del norte al sur, pasando por el oeste
  for (const [R, H, s] of [[11800, 760, 3], [9600, 420, 11]]) {
    const p = (i) => { const t = i / N, a = a0 + (a1 - a0) * t, b = Math.min(1, t * 6, (1 - t) * 6), h = H * b * (0.45 + 0.3 * Math.sin(t * 17 + s) + 0.16 * Math.sin(t * 41 + s * 2) + 0.1 * Math.sin(t * 97 + s) + 0.05 * Math.sin(t * 211)); return [Math.cos(a) * R, Math.max(5, h), -Math.sin(a) * R]; };
    for (let i = 0; i < N; i++) { const A = p(i), B = p(i + 1); for (const [q, h] of [[A, 0], [B, 0], [B, 1], [A, 0], [B, 1], [A, 1]]) { pos.push(q[0], h ? q[1] : -60, q[2]); alt.push(h ? q[1] / 760 : 0); } }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('alt', new THREE.Float32BufferAttribute(alt, 1));
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { bajo, tono: { value: new THREE.Color('#6d8aa6') }, noche }, vertexShader: 'attribute float alt; varying float a; void main() { a = alt; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform vec3 tono, bajo; uniform float noche; varying float a; void main() { gl_FragColor = vec4(mix(tono * (1. - noche * .9), bajo, mix(.8, .42, clamp(a * 2.2, 0., 1.))), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = -9; o.onBeforeRender = (r, e, c) => { o.position.set(c.position.x, 0, c.position.z); o.updateMatrixWorld(); }; return o; // van con la cámara: si no, al ir a la Albufera se quedaban en medio del campo
}

/** Humo de las chimeneas: bocanadas que suben, crecen y se deshacen. Un solo dibujo para todas. */
export class Humo {
  constructor() {
    this.max = 90; const N = this.max * 9, g = new THREE.BufferGeometry(); this.sitios = new Float32Array(N * 4);
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('sitio', new THREE.BufferAttribute(this.sitios, 4)); g.setDrawRange(0, 0);
    this.malla = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { reloj, noche, alto: { value: 800 } },
      vertexShader: `attribute vec4 sitio; uniform float reloj, alto; varying float v; void main() { float t = fract(reloj * .075 + sitio.w); v = t;
        vec3 p = sitio.xyz + vec3(t * 13. + sin(t * 7. + sitio.w * 20.) * 1.3, t * 21., t * 5.); vec4 q = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * q; gl_PointSize = min(160., (2.4 + t * 9.) * alto / -q.z); }`,
      fragmentShader: `varying float v; uniform float noche; void main() { float d = length(gl_PointCoord - .5) * 2.; float a = smoothstep(1., .1, d) * (1. - v) * smoothstep(0., .08, v) * .34; if (a < .01) discard; gl_FragColor = vec4(mix(vec3(.34), vec3(.62), v) * (1. - noche * .8), a);
        #include <colorspace_fragment>
      }` }));
    this.malla.frustumCulled = false; this.malla.renderOrder = 4;
  }

  poner(lista) {
    const l = lista.slice(0, this.max); l.forEach(([x, y, h], i) => { for (let j = 0; j < 9; j++) this.sitios.set([x, h, -y, j / 9 + i * 0.137], (i * 9 + j) * 4); });
    this.malla.geometry.setDrawRange(0, l.length * 9); this.malla.geometry.attributes.sitio.needsUpdate = true;
  }
}
