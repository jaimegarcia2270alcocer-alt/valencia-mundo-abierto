// Ambulancias, bomberos y policía: salen de su edificio, van por la calle con la sirena, atienden y vuelven. También el fuego, el humo y el agua.
import * as THREE from 'three';
import { Humo } from './ambiente.js';
import { FONDO, TIPOS } from '../simulacion/red.js';
import { carga } from '../simulacion/trafico.js';
import { camino } from '../simulacion/urgencias.js';

const COCHE = { fuego: 'bomberos', salud: 'ambulancia', robo: 'patrulla' }, PARA = { fuego: 15, salud: 9, robo: 7 }, TOPE = 9, GOTAS = 90, LENGUAS = 44, FUEGOS = 6;
/** Chapa según el año: los grises de los sesenta, los marrones de la Transición y los blancos de después. */
const pintura = (k, anyo) => (k === 'fuego' ? '#c02a20' : k === 'salud' ? '#f4f2ea' : anyo < 1979 ? '#7d8383' : anyo < 1987 ? '#8a6446' : '#f0f0ee');
const reloj = { value: 0 }, alto = { value: 800 };
const puntos = (n, atributos, vs, fs) => {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); for (const [k, t] of Object.entries(atributos)) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * t), t)); g.setDrawRange(0, 0);
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { reloj, alto }, vertexShader: vs, fragmentShader: fs })); m.frustumCulled = false; m.renderOrder = 5; return m;
};

/** La señal redonda que flota encima de un sitio. */
export function signo(fondo, camino) {
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 96;
  g.beginPath(); g.arc(48, 48, 42, 0, 7); g.fillStyle = '#fdfcf7'; g.fill(); g.lineWidth = 7; g.strokeStyle = fondo; g.stroke(); g.fillStyle = fondo; g.fill(new Path2D(camino));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.PointsMaterial({ map: t, size: 26, sizeAttenuation: false, transparent: true, depthTest: false, alphaTest: 0.1 });
}

export class Sirenas {
  /** ruta(P, clase, parcela): por dónde va. tinta(clase, año): de qué color es el coche. */
  constructor(ruta = camino, tinta = pintura) {
    this.ruta = ruta; this.tinta = tinta; this.grupo = new THREE.Group(); this.l = []; this.visto = null; this.humo = new Humo(); this.grupo.add(this.humo.malla); this.sellos = '';
    this.luces = puntos(TOPE * 2, { tono: 3 }, 'attribute vec3 tono; varying vec3 c; uniform float alto; void main() { c = tono; vec4 q = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * q; gl_PointSize = clamp(2.6 * alto / -q.z, 4., 70.); }',
      'varying vec3 c; void main() { float d = length(gl_PointCoord - .5) * 2.; float a = pow(max(0., 1. - d), 2.2) + step(d, .22); if (a * c.b < .02) discard; gl_FragColor = vec4(mix(c, vec3(1.), step(d, .18) * .7), min(1., a)); }');
    // cada lengua de fuego sube, se estrecha y se apaga
    this.fuego = puntos(LENGUAS * FUEGOS, { d: 2 }, `attribute vec2 d; uniform float reloj, alto; varying float v; void main() { float t = fract(reloj * (.7 + d.x * .5) + d.x * 9.); v = t; vec3 p = position + vec3(sin(reloj * 5. + d.x * 40.) * .35 * t, t * 5.6 * d.y, cos(reloj * 4. + d.x * 31.) * .3 * t);
      vec4 q = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * q; gl_PointSize = clamp((3.6 - t * 2.7) * d.y * alto / -q.z, 0., 150.); }`,
      'varying float v; void main() { vec2 p = gl_PointCoord - .5; float d = length(vec2(p.x * 1.5, p.y)) * 2.; float a = smoothstep(1., .2, d) * (1. - v * v); if (a < .03) discard; gl_FragColor = vec4(mix(vec3(1., .62, .08), vec3(.8, .13, .02), clamp(v * 1.1 + d * .5, 0., 1.)), a * .95); }');
    this.agua = puntos(GOTAS * 3, { a: 3, d: 1 }, `attribute vec3 a; attribute float d; uniform float reloj, alto; void main() { float t = fract(reloj * .9 + d); vec3 p = mix(a, position, t); p.y += 16. * t * (1. - t) * .45; p.x += sin(d * 90.) * t * .7; p.z += cos(d * 70.) * t * .7;
      vec4 q = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * q; gl_PointSize = clamp((.35 + t * .6) * alto / -q.z, 1., 26.); }`,
      'void main() { float d = length(gl_PointCoord - .5) * 2.; if (d > 1.) discard; gl_FragColor = vec4(.86, .93, .97, .5 * (1. - d)); }');
    this.grupo.add(this.fuego, this.agua, this.luces); this.signos = { fuego: signo('#c8342b', 'M50 16c4 12 18 20 18 38a20 20 0 01-40 0c0-9 5-14 9-21 2 5 4 7 7 8 1-10 2-18 6-25z'), salud: signo('#1f7a4d', 'M40 24h16v16h16v16H56v16H40V56H24V40h16z'), robo: signo('#28528c', 'M48 18l26 8c0 24-8 40-26 52C30 66 22 50 22 26z') };
  }

  /** Lo nuevo que ha pasado en la partida se convierte en salidas. */
  mirar(P, lejos) {
    const U = P.urgencias; if (!U) return; if (this.P !== P || this.visto === null) { this.P = P; this.l = []; this.visto = U.n; }
    for (const u of U.l) {
      if (u.id <= this.visto) continue; const p = P.red.parcelas.get(u.p), t = p && P.red.tramos.get(p.t); if (!t || lejos || this.l.length >= TOPE || (u.k !== 'fuego' && this.l.length > TOPE - 3)) continue;
      const c = u.de ? this.ruta(P, u.k, p) : null, a = P.red.nodos.get(t.a), b = P.red.nodos.get(t.b), fin = Math.max(6, Math.min(t.largo - 6, ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / t.largo));
      this.l.push({ u, k: u.k, p, c, t: t.id, fin, e: c ? 'va' : 'solo', i: 0, d: 0, reloj: 0, n: u.id, v: 0 });
    }
    this.visto = U.n;
  }

  /** Coloca la salida en la calle. Devuelve false si el camino ya no existe. */
  paso(P, m, dt) {
    const { red } = P, N = m.c.l, va = m.e === 'va', ult = red.tramos.get(m.t); if (!ult) return false;
    for (let g = 0; g < 9; g++) {
      const a = red.nodos.get(N[m.i]), b = red.nodos.get(N[m.i + 1]);
      if (m.e === 'va' && m.i >= N.length - 1) { // ya está en la calle del aviso
        const s = ult.a === N.at(-1) ? 1 : -1, hasta = s > 0 ? m.fin : ult.largo - m.fin; m.en = ult; m.s = s; const queda = hasta - m.d; if (queda <= 0.4) { m.e = 'para'; m.reloj = 0; m.d = hasta; return true; }
        m.v = Math.min(m.v + 9 * dt, 3 + queda * 1.1, 19); m.d += m.v * dt; return true;
      }
      if (m.e === 'para') { m.reloj += dt; if (m.reloj > PARA[m.k]) { m.e = 'vuelve'; m.v = 0; m.c = { ...m.c, l: [...N].reverse() }; m.i = -1; m.s = -m.s; m.d = ult.largo - m.d; } return true; }
      if (m.e === 'vuelve' && m.i < 0) { m.en = ult; m.v = Math.min(m.v + 4 * dt, 9); m.d += m.v * dt; if (m.d < ult.largo) return true; m.d -= ult.largo; m.i = 0; dt = 0; continue; }
      const t = a && b && red.tramos.get(a.tramos.find((k) => b.tramos.includes(k))); if (!t) return m.e === 'vuelve' ? false : m.i < N.length - 1 ? false : true;
      const q = Math.min(1, carga(t) || 0), tope = va ? 21 - 8 * q : TIPOS[t.tipo].velocidad * 1.1; m.en = t; m.s = t.a === a.id ? 1 : -1; m.v += Math.max(-14 * dt, Math.min(8 * dt, tope - m.v)); m.d += m.v * dt; dt = 0;
      if (m.d < t.largo) return true; m.d -= t.largo; m.i++; if (!va && m.i >= N.length - 1) return false;
    }
    return true;
  }

  /** Los coches que tienen una sirena detrás se arriman a la acera. */
  aparta(t, s, d) { for (const m of this.l) if (m.e === 'va' && m.en?.id === t && m.s === s && d > m.d - 4 && d < m.d + 42) return true; return false; }

  mover(P, dt, pinta, tam, r, alta, distancia) {
    reloj.value = r % 3600; if (alta) alto.value = alta; this.mirar(P, distancia > 2400); const anyo = P.anyo(), L = this.luces.geometry.attributes, F = this.fuego.geometry.attributes, A = this.agua.geometry.attributes, bocas = []; let nl = 0, nf = 0, na = 0;
    this.l = this.l.filter((m) => {
      if (!P.red.parcelas.has(m.p.id)) return false; if (m.e === 'solo') { m.reloj += dt; if (m.reloj > (m.k === 'fuego' ? 26 : 8)) return false; } else if (!this.paso(P, m, dt * (m.e === 'para' ? 1 : this.brio?.(m.k) ?? 1))) return false;
      if (m.c && m.en) {
        m.lado = m.e === 'para' ? 0.3 : m.e === 'vuelve' ? undefined : m.en.tipo === 3 ? 0.28 : 0.1; m.color = this.tinta(m.k, anyo); const o = pinta(m, m.en, m.s, COCHE[m.k]);
        if (o && m.e !== 'vuelve' && !this.sinLuz?.()) for (const q of [-1, 1]) { const on = Math.sin(r * 15 + q * 1.57 + m.n) > 0 ? 1 : 0.08; L.position.setXYZ(nl, o.x + Math.sin(o.g) * 0.55 * q * tam, o.z + (m.k === 'robo' ? 1.75 : 2.85) * tam, o.y + Math.cos(o.g) * 0.55 * q * tam); L.tono.setXYZ(nl++, 0.16 * on, 0.42 * on, on); }
        m.sitio = o;
      }
      if (m.k === 'fuego' && m.e !== 'vuelve' && nf < FUEGOS) {
        const p = m.p, fuerza = m.e === 'para' ? Math.max(0, 1 - Math.max(0, m.reloj - 3) / 9) : 1, h = this.altura?.(p) ?? 7, h0 = this.suelo?.(p) ?? 0, D = this.fondo?.(p) ?? FONDO, K = D / FONDO; if (fuerza > 0.04) {
          for (let i = 0; i < LENGUAS; i++) { const j = nf * LENGUAS + i, z = (i * 0.618) % 1, w = (i * 0.7549) % 1, cara = i % 3 === 0, u = (z - 0.5) * 7 * K, v = cara ? -D / 2 - 0.4 : (-5 + w * 9) * K, c = Math.cos(p.r), s = Math.sin(p.r); F.position.setXYZ(j, p.x + u * c - v * s, cara ? h0 + Math.min((h - h0) * 0.45, 9) : h + 0.3 + w * 1.1, -(p.y + u * s + v * c)); F.d.setXY(j, z, fuerza * (0.6 + w * 0.7)); } nf++; bocas.push([p.x, p.y, h + 1], [p.x + 2, p.y + 1, h]);
        }
        if (m.e === 'para' && m.reloj > 1.2 && m.reloj < 13 && na < 3) { const o = m.sitio; for (let i = 0; i < GOTAS; i++) { const j = na * GOTAS + i; A.a.setXYZ(j, o.x, o.z + 3, o.y); A.position.setXYZ(j, p.x, h - 1, -p.y); A.d.setX(j, i / GOTAS); } na++; }
      }
      return true;
    });
    for (const [m, n] of [[this.luces, nl], [this.fuego, nf * LENGUAS], [this.agua, na * GOTAS]]) { m.geometry.setDrawRange(0, n); m.visible = n > 0; if (n) for (const a of Object.values(m.geometry.attributes)) a.needsUpdate = true; }
    const sello = bocas.map((b) => b.map(Math.round)).join(); if (sello !== this.sellos) { this.sellos = sello; this.humo.poner(bocas); }
    this.senales(distancia);
  }

  /** Una señal encima de cada sitio que espera ayuda. */
  senales(d) {
    for (const [k, mat] of Object.entries(this.signos)) {
      const l = this.l.filter((m) => m.k === k && (m.e === 'va' || m.e === 'solo')); let o = this[`s_${k}`]; if (!o) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(TOPE * 3), 3)); o = this[`s_${k}`] = new THREE.Points(g, mat); o.frustumCulled = false; o.renderOrder = 7; this.grupo.add(o); }
      o.visible = l.length > 0 && d < 2200; if (!o.visible) continue; l.forEach((m, i) => o.geometry.attributes.position.setXYZ(i, m.p.x, (this.altura?.(m.p) ?? 7) + 11, -m.p.y)); o.geometry.setDrawRange(0, l.length); o.geometry.attributes.position.needsUpdate = true;
    }
  }

  /** La sirena más cercana a lo que se mira y cuánto se oye, de 0 a 1. */
  oye(x, y, d) { let v = 0, k = null; for (const m of this.l) if (m.e === 'va' && m.sitio) { const f = 1 - Math.hypot(m.sitio.x - x, -m.sitio.y - y, d * 0.8) / 480; if (f > v) { v = f; k = m.k; } } return k && { k, v }; }
}
