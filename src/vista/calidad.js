// Cielo y niveles de gráficos. En automático baja solo si el equipo no llega.
import * as THREE from 'three';

const CLAVE = 'elya-graficos';
export const NIVELES = {
  baja: { nombre: 'Bajos', pixel: 1, sombra: 1024, alcance: 0.35, ao: false },
  media: { nombre: 'Medios', pixel: 1.5, sombra: 2048, alcance: 0.8, ao: false },
  alta: { nombre: 'Altos', pixel: 1.75, sombra: 4096, alcance: 1.4, ao: true },
};
const ORDEN = ['baja', 'media', 'alta'];
const leer = () => { try { return localStorage.getItem(CLAVE); } catch { return null; } };

export class Calidad {
  constructor(vista) {
    this.v = vista; const g = leer();
    this.elegida = NIVELES[g] ? g : 'auto';
    this.poner(this.elegida === 'auto' ? (matchMedia('(pointer: coarse)').matches ? 'media' : 'alta') : g);
  }

  elegir(k) {
    this.elegida = k; try { localStorage.setItem(CLAVE, k); } catch { /* sin memoria: vale para esta vez */ }
    this.poner(k === 'auto' ? (matchMedia('(pointer: coarse)').matches ? 'media' : 'alta') : k); this.v.talla();
  }

  poner(k) {
    const { r, sol, edificios } = this.v, N = NIVELES[k];
    this.nivel = k; this.cuadros = 0; this.suma = 0; this.espera = 1.5;
    r.setPixelRatio(Math.min(devicePixelRatio, N.pixel));
    sol.shadow.mapSize.set(N.sombra, N.sombra); sol.shadow.map?.dispose(); sol.shadow.map = null;
    edificios.alcance = N.alcance;
    this.mezcla?.dispose(); this.mezcla = null;
  }

  talla(w, h) { this.w = w; this.h = h; this.mezcla?.dispose(); this.mezcla = null; }

  pintar(dt) {
    if (NIVELES[this.nivel].ao) { this.mezcla ??= new Rincones(this.v, this.w, this.h); this.mezcla.pintar(); } else this.v.r.render(this.v.escena, this.v.camara);
    if (this.elegida !== 'auto' || dt > 0.4 || document.hidden) return;
    if (this.espera > 0) { this.espera -= dt; return; }
    this.suma += dt; this.cuadros++;
    if (this.suma < 3) return;
    const ms = (this.suma / this.cuadros) * 1000, i = ORDEN.indexOf(this.nivel);
    this.suma = this.cuadros = 0;
    if (ms > 30 && i) { this.poner(ORDEN[i - 1]); this.v.talla(); }
  }
}

/** Oscurece los rincones: pie de los edificios, patios y debajo de los balcones. Se calcula con la profundidad de la imagen. */
class Rincones {
  constructor({ r, escena, camara }, w, h) {
    const k = r.getPixelRatio(), W = Math.round(w * k), H = Math.round(h * k), tri = new THREE.BufferGeometry();
    tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    Object.assign(this, { r, escena, camara, plano: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1) });
    this.foto = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(W, H, THREE.UnsignedIntType) });
    this.sombra = new THREE.WebGLRenderTarget(W >> 1, H >> 1, { depthBuffer: false });
    const vertexShader = 'varying vec2 uv2; void main() { uv2 = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }', base = { vertexShader, depthTest: false, depthWrite: false };
    const FONDO = 'uniform sampler2D prof; uniform mat4 inv; vec3 punto(vec2 u) { vec4 p = inv * vec4(vec3(u, texture2D(prof, u).x) * 2. - 1., 1.); return p.xyz / p.w; }';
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
    this.fin = new THREE.ShaderMaterial({ ...base, uniforms: { foto: { value: this.foto.texture }, ao: { value: this.sombra.texture }, px: { value: new THREE.Vector2(2 / W, 2 / H) } },
      fragmentShader: `varying vec2 uv2; uniform sampler2D foto, ao; uniform vec2 px;
      void main() {
        float s = 0.; for (int i = 0; i < 4; i++) for (int j = 0; j < 4; j++) s += texture2D(ao, uv2 + (vec2(float(i), float(j)) - 1.5) * px).x;
        vec3 c = texture2D(foto, uv2).rgb; gl_FragColor = vec4(c * mix(vec3(.30, .32, .42), vec3(1.), s / 16.), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
    this.cuadro = new THREE.Mesh(tri, this.ao); this.cuadro.frustumCulled = false;
  }

  pintar() {
    const { r, cuadro } = this, pasa = (m, d) => { cuadro.material = m; r.setRenderTarget(d); r.render(cuadro, this.plano); };
    r.setRenderTarget(this.foto); r.render(this.escena, this.camara);
    this.ao.uniforms.foco.value = 1 / (2 * Math.tan((this.camara.fov * Math.PI) / 360));
    const s = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; pasa(this.ao, this.sombra); pasa(this.fin, null); r.shadowMap.autoUpdate = s;
  }

  dispose() { this.foto.depthTexture.dispose(); this.foto.dispose(); this.sombra.dispose(); this.ao.dispose(); this.fin.dispose(); this.cuadro.geometry.dispose(); }
}

/** Bóveda con el degradado del cielo y el resplandor del sol. */
export function cielo(sol) {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 d; void main() { d = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }',
    fragmentShader: `varying vec3 d; void main() { vec3 n = normalize(d); float h = max(n.y, 0.), s = max(dot(n, normalize(vec3(-1100., 1900., 1000.))), 0.);
      vec3 c = mix(vec3(.60, .70, .75), vec3(.16, .36, .66), pow(h, .55)); c += vec3(1., .85, .6) * pow(s, 60.) * .35; gl_FragColor = vec4(c, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  });
  const o = new THREE.Mesh(new THREE.SphereGeometry(100, 24, 12), m); o.frustumCulled = false; o.renderOrder = -10;
  return o;
}
