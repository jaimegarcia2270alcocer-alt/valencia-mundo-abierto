// Ajustes de gráficos: niveles hechos, ajustes sueltos y un automático que se adapta al equipo.
import * as THREE from 'three';
import { Cine } from './cine.js';
import { ponRealista } from './detalle.js';
import { Pulido, revelado } from './pulido.js';
import { Ritmo } from './ritmo.js';
import './sombras.js';

const CLAVE = 'elya-graficos-2';
/** Cada ajuste tiene escalones de menos a más. «pixel» es la nitidez, «alcance» hasta dónde se ven los detalles. */
export const NIVELES = {
  baja: { pixel: 1, sombras: 1, plantas: 0, alcance: 0.35, gente: 0.4, rincones: false, cine: 0 },
  media: { pixel: 1.5, sombras: 3, plantas: 2, alcance: 1, gente: 0.8, rincones: true, cine: 0 },
  alta: { pixel: 1.5, sombras: 4, plantas: 3, alcance: 1.6, gente: 1, rincones: true, cine: 1 },
  ultra: { pixel: 3, sombras: 5, plantas: 3, alcance: 5, gente: 2.4, rincones: true, cine: 1 },
  realista: { pixel: 3, sombras: 5, plantas: 3, alcance: 5, gente: 2.4, rincones: true, cine: 2 },
};
export const ESCALONES = { pixel: [0.6, 0.8, 1, 1.25, 1.5, 2, 3], sombras: [0, 1, 2, 3, 4, 5], plantas: [0, 1, 2, 3], alcance: [0.35, 0.8, 1, 1.6, 3, 5], gente: [0, 0.4, 0.8, 1, 1.6, 2.4], rincones: [false, true], cine: [0, 1, 2] };
/** Cuánta luz entra: sin revelado, con revelado de colores vivos y con color de película. */
export const LUZ = [1.12, 1.72, 2.05];
const SOMBRA = [0, 1024, 2048, 3072, 4096, 8192], SIEMBRA = [0, 300, 480, 640];
const leer = () => { try { return JSON.parse(localStorage.getItem(CLAVE)) ?? {}; } catch { return {}; } };

export class Calidad {
  constructor(vista) {
    this.v = vista; const g = leer();
    this.elegida = NIVELES[g.nivel] || g.nivel === 'propia' ? g.nivel : 'auto'; this.fps = g.fps === 30 ? 30 : 60; this.luz = ['ciclo', 'dia', 'tarde', 'noche'].includes(g.luz) ? g.luz : 'ciclo'; this.dia = ['12', '24', '60'].includes(g.dia) ? g.dia : '24'; this.contador = !!g.contador;
    this.tarjeta = this.equipo(); this.fino = 1; this.media = 16;
    this.poner(this.elegida === 'auto' ? this.primera() : this.elegida, this.elegida === 'propia' ? { ...NIVELES.media, ...g.a } : undefined);
  }

  /** Qué tarjeta dibuja: con la que va dentro del procesador se empieza en medios. */
  equipo() {
    try { const g = this.v.r.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); return String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER)); } catch { return ''; }
  }

  /** ¿Dibuja la gráfica que va dentro del procesador? */
  integrada() { return /intel(?!.*\barc\b)|uhd|iris|radeon(\(tm\))? graphics|vega \d+ graphics|swiftshader|llvmpipe|mali|adreno|powervr/i.test(this.tarjeta); }

  /** El nombre de la tarjeta, sin la jerga del navegador. */
  nombreTarjeta() { const t = this.tarjeta.replace(/^ANGLE \((.*)\)$/, '$1').split(', '); return (t[1] ?? t[0] ?? '').replace(/\s*(Direct3D|vs_|OpenGL|\(0x|Vulkan).*$/i, '').slice(0, 60); }

  primera() { return matchMedia('(pointer: coarse)').matches || /swiftshader|llvmpipe|software/i.test(this.tarjeta) ? 'media' : 'alta'; } // el juego está pensado para ordenador: empieza arriba y, si no puede, baja solo

  guardar() { try { localStorage.setItem(CLAVE, JSON.stringify({ nivel: this.elegida, a: this.a, fps: this.fps, luz: this.luz, dia: this.dia, contador: this.contador })); } catch { /* sin memoria: vale para esta vez */ } }

  elegir(k) { this.elegida = k; this.ritmo = null; this.fino = 1; this.poner(k === 'auto' ? this.primera() : k); this.v.talla(); this.guardar(); }

  /** Sube o baja un escalón de un ajuste suelto. */
  ajustar(k, d) {
    const E = ESCALONES[k]; let i = 0; E.forEach((v, j) => { if (Math.abs(+v - +this.a[k]) < Math.abs(+E[i] - +this.a[k])) i = j; });
    this.elegida = 'propia'; this.ritmo = null; this.fino = 1; this.poner('propia', { ...this.a, [k]: E[Math.max(0, Math.min(E.length - 1, i + d))] }); this.v.talla(); this.guardar();
  }

  poner(k, a = NIVELES[k]) {
    const { r, sol, edificios, huerta, vida } = this.v, antes = this.a;
    this.nivel = k; this.a = { ...a };
    sol.shadow.radius = a.sombras > 3 ? 2 : 1; // borde fino o suave
    this.medir();
    if (antes?.sombras !== a.sombras) { sol.castShadow = a.sombras > 0; const n = Math.min(r.capabilities.maxTextureSize, SOMBRA[a.sombras] || 512); sol.shadow.mapSize.set(n, n); sol.shadow.map?.dispose(); sol.shadow.map = null; this.v.sombrear = true; }
    this.a.cine = +a.cine || 0; r.toneMapping = a.cine ? THREE.AgXToneMapping : THREE.ACESFilmicToneMapping; r.toneMappingExposure = LUZ[this.a.cine]; const fino = a.cine > 0 && a.pixel > 2; ponRealista(!!a.cine, this.a.cine === 2 ? 1 : fino ? 0.6 : 0, fino || this.a.cine === 2); this.hierba = fino ? 2 : this.a.cine; if (this.v.ambiente) this.v.ambiente.de.set(0, 1, 0); // al cambiar de modo el sol se recoloca
    edificios.alcance = a.alcance; this.v.frondoso(a.rincones); // solo el nivel más bajo se queda con los árboles sencillos
    huerta.radio = SIEMBRA[a.plantas]; huerta.lleno = this.hierba === 2; this.v.plantasLago = [0, 0.6, 1, 1.3][a.plantas]; if (this.v.lago) this.v.lago.plantas = this.v.plantasLago; vida.cuanta = a.gente; if (this.v.coches) this.v.coches.tope = [120, 180, 260, 330, 450, 700][ESCALONES.gente.indexOf(a.gente)] ?? 260; vida.fino = a.alcance < 0.5 ? 0 : 25 + a.alcance * 55; if (this.v.escenas) this.v.escenas.cuanta = a.gente; this.v.ambiente.modo = this.luz; this.v.ambiente.dura = this.dia * 60;
    this.mezcla?.dispose(); this.mezcla = null;
  }

  /** Cuántos puntos se dibujan por cada punto de la página. Con «pixel» 3 se dibuja más fino que la pantalla y luego se reduce: adiós a los dientes. */
  pixel() { const p = devicePixelRatio, n = this.a.pixel; return Math.max(0.5, (n > 2 ? Math.min(Math.max(2, p), p * (p < 1.3 ? 2 : 1.5)) : Math.min(p, n)) * this.fino); }

  /** El lienzo va siempre a los puntos de la pantalla; lo que cambia es la finura a la que se dibuja la ciudad. */
  medir() { const { r } = this.v, e = this.pixel(); this.v.escala = e; r.setPixelRatio(this.a.cine || this.a.rincones ? Math.max(1, Math.min(devicePixelRatio, 2)) : e); }

  /** Si al equipo le sobra fuerza y la pantalla tiene más puntos, el automático sube la nitidez poco a poco. */
  cima() { return Math.max(1, Math.min(2, devicePixelRatio / this.a.pixel)); }

  talla(w = this.w, h = this.h) { this.w = w; this.h = h; this.mezcla?.dispose(); this.mezcla = null; }

  dibujar() { if (this.a.cine) { this.mezcla ??= new Cine(this.v, this.w, this.h, this.a.cine === 1); this.mezcla.pintar(); } else if (this.a.rincones) { this.mezcla ??= new Rincones(this.v, this.w, this.h); this.mezcla.pintar(); } else this.v.r.render(this.v.escena, this.v.camara); }

  pintar(dt) {
    this.dibujar();
    if (dt > 0.4 || document.hidden || this.quieta) return;
    this.media += (dt * 1000 - this.media) * 0.05;
    if (this.elegida !== 'auto') return;
    const R = this.ritmo ??= new Ritmo(this.primera());
    if (!R.paso(dt, this.fps, this.cima())) return;
    this.fino = R.fino; if (R.nivel !== this.nivel) this.poner(R.nivel); this.v.talla();
  }
}

/** Oscurece los rincones: pie de los edificios, patios y debajo de los balcones. Se calcula con la profundidad de la imagen. */
export class Rincones {
  constructor({ r, escena, camara, escala }, w, h) {
    const k = escala ?? r.getPixelRatio(), R = revelado(r), W = Math.round(w * k), H = Math.round(h * k), tri = new THREE.BufferGeometry();
    tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    Object.assign(this, { r, escena, camara, plano: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1) });
    this.foto = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4, stencilBuffer: true, depthTexture: new THREE.DepthTexture(W, H, THREE.UnsignedInt248Type, undefined, undefined, undefined, undefined, undefined, undefined, THREE.DepthStencilFormat) });
    this.pule = new Pulido(r, W, H, k / r.getPixelRatio());
    this.sombra = new THREE.WebGLRenderTarget(W >> 1, H >> 1, { depthBuffer: false });
    const vertexShader = 'varying vec2 uv2; void main() { uv2 = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }', base = { vertexShader, depthTest: false, depthWrite: false };
    const FONDO = 'uniform sampler2D prof; uniform mat4 inv; float fondo(vec2 u) { ivec2 t = textureSize(prof, 0); float n = texelFetch(prof, clamp(ivec2(u * vec2(t) + .25), ivec2(0), t - 1), 0).x * 2. - 1.; return inv[3][2] / (inv[2][3] * n + inv[3][3]); } vec3 punto(vec2 u) { vec2 t = vec2(textureSize(prof, 0)); float z = fondo(u); u = (floor(u * t + .25) + .5) / t * 2. - 1.; return vec3(u.x * inv[0][0] * -z, u.y * inv[1][1] * -z, z); }'; // de la profundidad a metros, sin multiplicar matrices
    this.ao = new THREE.ShaderMaterial({ ...base, toneMapped: false, uniforms: { prof: { value: this.foto.depthTexture }, inv: { value: camara.projectionMatrixInverse }, foco: { value: 1 }, px: { value: new THREE.Vector2(1 / W, 1 / H) } },
      fragmentShader: `varying vec2 uv2; uniform float foco; uniform vec2 px; ${FONDO}
      void main() {
        vec3 p = punto(uv2); if (-p.z > 3000.) { gl_FragColor = vec4(1.); return; }
        vec3 dx1 = punto(uv2 + vec2(px.x, 0.)) - p, dx2 = p - punto(uv2 - vec2(px.x, 0.)), dy1 = punto(uv2 + vec2(0., px.y)) - p, dy2 = p - punto(uv2 - vec2(0., px.y));
        vec3 n = normalize(cross(abs(dx1.z) < abs(dx2.z) ? dx1 : dx2, abs(dy1.z) < abs(dy2.z) ? dy1 : dy2));
        float giro = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.2832, R = 6.5, o = 0.;
        vec2 e = clamp(R * foco / -p.z, 0., .12) * vec2(px.x / px.y, 1.);
        for (int i = 0; i < 14; i++) {
          float k = (float(i) + .5) / 14.; float a = giro + float(i) * 2.39996;
          vec3 v = punto(uv2 + vec2(cos(a), sin(a)) * e * sqrt(k)) - p; float l = length(v);
          o += max(0., dot(v, n) / (l + .01) - .12) * smoothstep(R * 1.8, R * .5, l);
        }
        gl_FragColor = vec4(vec3(mix(clamp(1. - o / 14. * 2.3, .25, 1.), 1., smoothstep(900., 3000., -p.z))), 1.);
      }` });
    this.fin = new THREE.ShaderMaterial({ ...base, toneMapped: false, uniforms: { toneMappingExposure: { value: 1 }, foto: { value: this.foto.texture }, ao: { value: this.sombra.texture }, px: { value: new THREE.Vector2(2 / W, 2 / H) } },
      fragmentShader: `${R.cabeza}varying vec2 uv2; uniform sampler2D foto, ao; uniform vec2 px;
      void main() {
        float s = 0.; for (int i = 0; i < 4; i++) for (int j = 0; j < 4; j++) s += texture2D(ao, uv2 + (vec2(float(i), float(j)) - 1.5) * px).x;
        vec3 c = texture2D(foto, uv2).rgb; gl_FragColor = vec4(c * mix(vec3(.30, .32, .42), vec3(1.), s / 16.), 1.);
        ${R.cuerpo}
      }` });
    this.cuadro = new THREE.Mesh(tri, this.ao); this.cuadro.frustumCulled = false;
  }

  pintar() {
    const { r, cuadro } = this, pasa = (m, d) => { cuadro.material = m; r.setRenderTarget(d); r.render(cuadro, this.plano); };
    r.setRenderTarget(this.foto); r.render(this.escena, this.camara);
    this.ao.uniforms.foco.value = 1 / (2 * Math.tan((this.camara.fov * Math.PI) / 360));
    const s = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; pasa(this.ao, this.sombra); this.fin.uniforms.toneMappingExposure.value = r.toneMappingExposure; pasa(this.fin, this.pule.lienzo); pasa(this.pule.m, null); r.shadowMap.autoUpdate = s;
  }

  dispose() { this.pule.dispose(); this.foto.depthTexture.dispose(); this.foto.dispose(); this.sombra.dispose(); this.ao.dispose(); this.fin.dispose(); this.cuadro.geometry.dispose(); }
}
