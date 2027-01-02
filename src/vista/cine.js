// El revelado del modo realista: la escena se dibuja con toda su luz y luego se le añaden sombras de contacto, bruma, resplandor y color de película.
import * as THREE from 'three';
import { noche } from './detalle.js';
import { Pulido, revelado } from './pulido.js';

const VERT = 'varying vec2 uv2; void main() { uv2 = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }';
const PROF = 'uniform sampler2D prof; uniform mat4 inv; float fondo(vec2 u) { ivec2 t = textureSize(prof, 0); float n = texelFetch(prof, clamp(ivec2(u * vec2(t) + .25), ivec2(0), t - 1), 0).x * 2. - 1.; return inv[3][2] / (inv[2][3] * n + inv[3][3]); } vec3 punto(vec2 u) { vec2 t = vec2(textureSize(prof, 0)); float z = fondo(u); u = (floor(u * t + .25) + .5) / t * 2. - 1.; return vec3(u.x * inv[0][0] * -z, u.y * inv[1][1] * -z, z); }'; // de la profundidad a metros, sin multiplicar matrices

export class Cine {
  constructor(vista, w, h, viva = false) { // viva: los mismos pasos con menos muestras y los colores alegres del juego
    const { r, camara, ambiente } = vista, k = vista.escala ?? r.getPixelRatio(), W = Math.max(2, Math.round(w * k)), H = Math.max(2, Math.round(h * k)), tri = new THREE.BufferGeometry();
    tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    Object.assign(this, { vista, r, camara, plano: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1) });
    const lienzo = (a, b) => new THREE.WebGLRenderTarget(Math.max(1, a), Math.max(1, b), { depthBuffer: false, type: THREE.HalfFloatType });
    this.foto = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4, stencilBuffer: true, depthTexture: new THREE.DepthTexture(W, H, THREE.UnsignedInt248Type, undefined, undefined, undefined, undefined, undefined, undefined, THREE.DepthStencilFormat) });
    this.pule = new Pulido(r, W, H, k / r.getPixelRatio()); const R = revelado(r), q = k / r.getPixelRatio() > 1.2 ? 0 : 1; // en Ultra las sombras de contacto se calculan punto a punto
    this.sombra = [0, 1].map(() => new THREE.WebGLRenderTarget(W >> q, H >> q, { depthBuffer: false }));
    this.luces = [1, 2, 3, 4, 5].map((n) => lienzo(W >> n, H >> n)); this.brillos = this.luces.slice(0, 4).map((t) => lienzo(t.width, t.height));
    this.viva = viva; if (!viva) this.velos = [2, 3].map((n) => lienzo(W >> n, H >> n)); // la foto desenfocada
    const prof = { value: this.foto.depthTexture }, inv = { value: camara.projectionMatrixInverse }, px = { value: new THREE.Vector2(1 / W, 1 / H) }, mat = (uniforms, fragmentShader, mas) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader, uniforms, depthTest: false, depthWrite: false, toneMapped: false, ...mas });
    // sombra de contacto a dos escalas: rincones y molduras, y el hueco grande entre edificios
    this.mAo = mat({ prof, inv, px, foco: { value: 1 } }, `varying vec2 uv2; uniform float foco; uniform vec2 px; ${PROF}
      float mira(vec3 p, vec3 n, float R, float giro, int N) { float o = 0.; vec2 e = clamp(R * foco / -p.z, 0., .16) * vec2(px.x / px.y, 1.);
        for (int i = 0; i < N; i++) { float k = (float(i) + .5) / float(N), a = giro + float(i) * 2.39996; vec3 v = punto(uv2 + vec2(cos(a), sin(a)) * e * sqrt(k)) - p; float l = length(v);
          o += max(0., dot(v, n) / (l + .01) - .08) * smoothstep(R * 1.7, R * .4, l); }
        return o / float(N); }
      void main() {
        vec3 p = punto(uv2); if (-p.z > 4000.) { gl_FragColor = vec4(1.); return; }
        vec3 dx1 = punto(uv2 + vec2(px.x, 0.)) - p, dx2 = p - punto(uv2 - vec2(px.x, 0.)), dy1 = punto(uv2 + vec2(0., px.y)) - p, dy2 = p - punto(uv2 - vec2(0., px.y));
        vec3 n = normalize(cross(abs(dx1.z) < abs(dx2.z) ? dx1 : dx2, abs(dy1.z) < abs(dy2.z) ? dy1 : dy2));
        float giro = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.2832;
        float c = mira(p, n, 2.2, giro, ${viva ? 7 : 12}) * 1.5 + mira(p, n, 13., giro + 1., ${viva ? 10 : 18}) * 2.1;
        gl_FragColor = vec4(vec3(mix(clamp(1. - c, .12, 1.), 1., smoothstep(1500., 4000., -p.z))), 1.); }`);
    // se alisa sin salirse de los bordes de cada objeto
    this.mAlisa = mat({ ao: { value: null }, prof, inv, paso: { value: new THREE.Vector2() } }, `varying vec2 uv2; uniform sampler2D ao; uniform vec2 paso; ${PROF}
      void main() { float z = fondo(uv2), s = 0., t = 0.; for (int i = -4; i <= 4; i++) { vec2 u = uv2 + paso * float(i); float w = exp(-float(i * i) * .09) * exp(-abs(fondo(u) - z) * 9. / max(1., -z * .02) ); s += texture2D(ao, u).x * w; t += w; } gl_FragColor = vec4(vec3(s / t), 1.); }`);
    this.mBaja = mat({ foto: { value: null }, px: { value: new THREE.Vector2() }, corte: { value: 0 } }, `varying vec2 uv2; uniform sampler2D foto; uniform vec2 px; uniform float corte;
      vec3 t(float a, float b) { vec3 c = texture2D(foto, uv2 + vec2(a, b) * px).rgb; if (any(isnan(c)) || any(isinf(c))) c = vec3(.3); c = clamp(c, 0., 24.); if (corte > 0.) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(corte, corte * 2.2, l); } return c; }
      void main() { gl_FragColor = vec4(t(0., 0.) * .25 + (t(-1., -1.) + t(1., -1.) + t(-1., 1.) + t(1., 1.)) * .125 + (t(-2., 0.) + t(2., 0.) + t(0., 2.) + t(0., -2.)) * .0625, 1.); }`);
    this.mSube = mat({ foto: { value: null }, base: { value: null }, px: { value: new THREE.Vector2() } }, `varying vec2 uv2; uniform sampler2D foto, base; uniform vec2 px; vec3 t(float a, float b) { return texture2D(foto, uv2 + vec2(a, b) * px).rgb; }
      void main() { gl_FragColor = vec4(texture2D(base, uv2).rgb + (t(0., 0.) * 4. + (t(-1., 0.) + t(1., 0.) + t(0., 1.) + t(0., -1.)) * 2. + t(-1., -1.) + t(1., -1.) + t(-1., 1.) + t(1., 1.)) / 16. * .85, 1.); }`);
    this.mFin = mat({ foto: { value: this.foto.texture }, ao: { value: this.sombra[1].texture }, brillo: { value: this.brillos[0].texture }, prof, inv, mundo: { value: camara.matrixWorld }, px, aire: { value: new THREE.Color() }, sol: { value: new THREE.Color() }, de: ambiente.u.de, noche, grano: { value: 0 }, toneMappingExposure: { value: 1 }, velo: { value: this.velos?.[1].texture ?? null }, corto: { value: this.velos?.[0].texture ?? null }, enfoque: { value: 300 } }, `${R.cabeza}varying vec2 uv2; uniform float enfoque; uniform sampler2D foto, ao, brillo, velo, corto; uniform mat4 mundo; uniform vec3 aire, sol, de; uniform vec2 px; uniform float noche, grano; ${PROF}
      float az(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      void main() {
        vec3 c = texture2D(foto, uv2).rgb;
        // un punto de nitidez, como una lente buena
        vec3 v = (texture2D(foto, uv2 + vec2(px.x, 0.)).rgb + texture2D(foto, uv2 - vec2(px.x, 0.)).rgb + texture2D(foto, uv2 + vec2(0., px.y)).rgb + texture2D(foto, uv2 - vec2(0., px.y)).rgb) * .25;
        if (any(isnan(c)) || any(isnan(v)) || min(c.r, min(c.g, c.b)) < -.5) c = v = texture2D(brillo, uv2).rgb; // un píxel roto no se ve ni mancha
        { float hay = max(abs(c.r - v.r), max(abs(c.g - v.g), abs(c.b - v.b))) / (max(v.r, max(v.g, v.b)) + .05); c = max(c + clamp((c - v) * .28 * (1. - smoothstep(.10, .34, hay)), -.1, .1), 0.); } // en los bordes no: los dejaba dentados
        float d = texture2D(prof, uv2).x; vec3 p = punto(uv2);
        ${viva ? '' : `{ // enfoque: nítido donde miras; el fondo se ablanda, como en una foto. Con el mapa entero a la vista no se desenfoca
          float q = (d < 1. ? length(p) : 1e5) / enfoque, b = smoothstep(1.7, 5.5, q) * .9 * (1. - smoothstep(500., 1300., enfoque));
          c = mix(c, texture2D(corto, uv2).rgb, smoothstep(.0, .45, b)); c = mix(c, texture2D(velo, uv2).rgb, smoothstep(.4, 1., b)); }`}
        if (d < 1.) {
          vec2 ta = vec2(textureSize(ao, 0)), fa = uv2 * ta - .5, ia = floor(fa); fa -= ia; float s = 0., sw = 0.; // la sombra de contacto se amplía sin salirse de cada objeto
          for (int i = 0; i < 4; i++) { vec2 e = vec2(float(i & 1), float(i >> 1)), u = (ia + e + .5) / ta, pe = mix(1. - fa, fa, e); float w = (pe.x * pe.y + .002) * exp(-abs(fondo(u) - p.z) * 4. / max(1., -p.z * .02)) + 1e-5; s += texture2D(ao, u).x * w; sw += w; } s /= sw;
          c *= mix(vec3(.15, .16, .23), vec3(1.), pow(s, 1.3));
          // bruma: más espesa cerca del suelo y dorada hacia el sol
          vec3 w = (mundo * vec4(p, 1.)).xyz, o = mundo[3].xyz, r = w - o; float L = length(r), medio = max(20., (w.y + o.y) * .5);
          float f = 1. - exp(-max(0., L - ${viva ? '350.' : '160.'}) * mix(${viva ? '.000062' : '.000135'}, .00014, noche) * mix(1.25, .55, clamp(medio / 900., 0., 1.))); f = min(f${viva ? ' * .36' : ''}, .72);
          float g = pow(max(dot(r / L, normalize(de)), 0.), 5.); c = mix(c, aire + sol * (g * .55${viva ? '' : ' + .10'}), f);
        }
        c += texture2D(brillo, uv2).rgb * mix(.05, .10, noche);
        gl_FragColor = vec4(c, 1.);
        ${R.cuerpo}
        // revelado: menos color chillón, verdes de verdad, luces cálidas y sombras frías
        c = gl_FragColor.rgb; float l = dot(c, vec3(.2126, .7152, .0722)); float verde = clamp((c.g - max(c.r, c.b)) * 5., 0., 1.);
        c = mix(vec3(l), c, ${viva ? 'mix(mix(1.5, 1.22, verde), .82, noche)' : 'mix(1.26, .96, verde)'}); c.r += verde * ${viva ? '.03' : '.018'}; c = mix(c, c * c * (3. - 2. * c), ${viva ? '.84' : '.92'});
        ${viva ? 'c *= 1. - noche * .34 * (1. - clamp((c.r - c.b) * 4., 0., 1.)); // de noche manda lo encendido' : 'float ca = clamp((c.r - c.b) * 4., 0., 1.); c = mix(c, vec3(dot(c, vec3(.3, .55, .15))) * vec3(.80, .88, 1.04), noche * .5 * (1. - ca));'}
        c *= mix(vec3(.95, .985, 1.05), vec3(1.0, 1.0, .985), smoothstep(.1, .75, l));
        vec2 q = uv2 - .5; c *= 1. - dot(q, q) * ${viva ? '.22' : '.42'}; c += (az(gl_FragCoord.xy + grano) - .5) * ${viva ? '.008' : '.022'};
        gl_FragColor = vec4(c, 1.);
      }`);
    this.cuadro = new THREE.Mesh(tri, this.mAo); this.cuadro.frustumCulled = false;
  }

  pasa(m, d) { this.cuadro.material = m; this.r.setRenderTarget(d); this.r.render(this.cuadro, this.plano); }

  pintar() {
    const { r, camara, vista } = this, { escena } = vista;
    r.setRenderTarget(this.foto); r.render(escena, camara);
    this.mAo.uniforms.foco.value = 1 / (2 * Math.tan((camara.fov * Math.PI) / 360));
    const s = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false;
    this.pasa(this.mAo, this.sombra[0]); const A = this.mAlisa.uniforms, [a, b] = this.sombra;
    A.ao.value = a.texture; A.paso.value.set(1 / a.width, 0); this.pasa(this.mAlisa, b); A.ao.value = b.texture; A.paso.value.set(0, 1 / a.height); this.pasa(this.mAlisa, a); this.mFin.uniforms.ao.value = a.texture;
    let de = this.foto; const B = this.mBaja.uniforms, S = this.mSube.uniforms;
    if (this.velos) { for (const t of this.velos) { B.foto.value = de.texture; B.px.value.set(1.6 / t.width / 2, 1.6 / t.height / 2); B.corte.value = 0; this.pasa(this.mBaja, t); de = t; } de = this.foto; this.mFin.uniforms.enfoque.value = camara.position.distanceTo(vista.control.target); }
    this.luces.forEach((t, i) => { B.foto.value = de.texture; B.px.value.set(1 / de.width, 1 / de.height); B.corte.value = i ? 0 : 0.95; this.pasa(this.mBaja, t); de = t; });
    for (let i = this.brillos.length - 1; i >= 0; i--) { S.foto.value = de.texture; S.px.value.set(1 / de.width, 1 / de.height); S.base.value = this.luces[i].texture; this.pasa(this.mSube, this.brillos[i]); de = this.brillos[i]; }
    const F = this.mFin.uniforms, am = vista.ambiente; F.aire.value.copy(escena.fog.color).lerp(am.u.bajo.value, 0.5); { const n = noche.value; F.aire.value.r *= 0.62 + 0.2 * n; F.aire.value.g *= 0.80 + 0.1 * n; } F.sol.value.copy(am.sol.color).multiplyScalar(0.5 * (1 - noche.value)); F.grano.value = (F.grano.value + 7.3) % 97;
    F.toneMappingExposure.value = r.toneMappingExposure; this.pasa(this.mFin, this.pule.lienzo); this.pasa(this.pule.m, null); r.shadowMap.autoUpdate = s;
  }

  dispose() { this.pule.dispose(); this.foto.depthTexture.dispose(); for (const t of [this.foto, ...this.sombra, ...this.luces, ...this.brillos, ...(this.velos ?? [])]) t.dispose(); for (const m of [this.mAo, this.mAlisa, this.mBaja, this.mSube, this.mFin]) m.dispose(); this.cuadro.geometry.dispose(); }
}
