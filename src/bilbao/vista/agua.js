// El agua de la ría: marea, corriente, fango en suspensión, rojo de mina, reflejo del cielo y, en los niveles altos, de los barcos y las orillas.
import * as THREE from 'three';
import { cielo, noche, reloj } from '../../vista/detalle.js';

const RUIDO = 'float azA(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); } float ruA(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(azA(i), azA(i + vec2(1., 0.)), f.x), mix(azA(i + vec2(0., 1.)), azA(i + 1.), f.x), f.y); } vec3 olaA(vec2 p) { float a = ruA(p), b = ruA(p + vec2(.35, 0.)), c = ruA(p + vec2(0., .35)); return vec3(b - a, c - a, 0.) * 1.6; }';
export class Agua {
  constructor(L) {
    const T = L.T, x0 = -8000, x1 = T.x1, y0 = T.y0, y1 = 8000, W = T.nx, H = T.ny, d = new Uint8Array(W * H * 4); // r: hondura, g y b: hacia dónde corre
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const k = j * W + i; d[k * 4] = Math.max(0, Math.min(255, 128 - T.h[k] * 20)); d[k * 4 + 1] = d[k * 4 + 2] = 128; d[k * 4 + 3] = 255; } const R = L.rutas.ria; void R;
    const t = new THREE.DataTexture(d, W, H); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; const g = new THREE.PlaneGeometry(x1 - x0, y1 - y0); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, -(y0 + y1) / 2);
    this.u = { hondo: { value: t }, caja: { value: new THREE.Vector4(T.x0 - T.p / 2, T.y0 - T.p / 2, W * T.p, H * T.p) }, sucio: { value: 0 }, corre: { value: 0 }, marea: { value: 0 }, nivelA: { value: 0 }, espejo: { value: null }, hayEspejo: { value: 0 }, vista2: { value: new THREE.Vector2(1, 1) }, seco: { value: new THREE.Vector4(9e5, 9e5, 9e5, 9e5) } };
    const m = this.mat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .16, metalness: 0 });
    m.onBeforeCompile = (s) => { Object.assign(s.uniforms, this.u, { cAlto: cielo.alto, cBajo: cielo.bajo, noche, reloj }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vM;').replace('#include <project_vertex>', '#include <project_vertex>\nvM = (modelMatrix * vec4(transformed, 1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vM; uniform vec3 cAlto, cBajo; uniform vec4 caja; uniform float noche, reloj, sucio, corre, marea, nivelA, hayEspejo; uniform vec2 vista2; uniform vec4 seco; uniform sampler2D hondo, espejo; vec3 nA = vec3(0., 1., 0.); float espumaA = 0., turbioA = 0., marA = 0.; ${RUIDO}`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          vec2 pA = vec2(vM.x, -vM.z); if (pA.x > seco.x && pA.x < seco.z && pA.y > seco.y && pA.y < seco.w) discard; float fondo = (texture2D(hondo, (pA - caja.xy) / caja.zw).r * 255. - 128.) / 20. + nivelA; if (pA.x < caja.x || pA.y > caja.y + caja.w) fondo = 6.; marA = smoothstep(900., 1500., pA.y); float lejosA = distance(vM, cameraPosition), cercaA = 1. - smoothstep(60., 520., lejosA);
          vec2 fl = vec2(.55, -.75) * corre; vec2 oA = mat2(.825, .565, -.565, .825) * vM.xz; vec3 w1 = olaA(oA * vec2(.30, .55) + fl * .3 + reloj * vec2(.16, .22)), w2 = olaA(vM.zx * vec2(.95, 1.5) - reloj * vec2(.45, -.3)), w3 = olaA(oA.yx * vec2(.035, .06) - reloj * vec2(.03, .04));
          float fuerza = mix(.10, .24, marA) / (1. + lejosA * .0045); nA = normalize(vec3((w1.x + w2.x * .6 * cercaA + w3.x * .8) * fuerza, 1., (w1.y + w2.y * .6 * cercaA + w3.y * .8) * fuerza));
          float a1 = ruA(vM.xz * .007 + reloj * .006), a2 = ruA(vec2(vM.x * .055 + vM.z * .02, vM.z * .03) + fl * reloj * .02), hondura = smoothstep(.0, 3.4, fondo); turbioA = (1. - marA) * (.35 + .65 * a1);
          float mina = exp(-dot(pA - vec2(405., -140.), pA - vec2(405., -140.)) / 240000.) + .55 * exp(-dot(pA - vec2(360., 60.), pA - vec2(360., 60.)) / 420000.); // el mineral lavado tiñe Luchana y se va aclarando hacia la mar
          vec3 limo = mix(vec3(.118, .104, .066), vec3(.050, .066, .048), hondura), rojoA = mix(vec3(.20, .082, .038), vec3(.115, .056, .032), hondura), mares = mix(vec3(.055, .105, .095), vec3(.016, .062, .082), hondura);
          diffuseColor.rgb = mix(mix(limo, rojoA, clamp(sucio * (mina * 1.1 + .22) * (.55 + a2 * .7), 0., .92)), mares, marA * .95) * (.84 + a1 * .22 + a2 * .16);
          float orilla = 1. - smoothstep(.0, .55, fondo + (a2 - .5) * .4 + .06 * sin(reloj * .9 + a2 * 9.)); espumaA = orilla * smoothstep(.52, .8, ruA(vM.xz * .9 + reloj * .12) * .55 + a2 * .5) * .5;
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.46, .45, .38), espumaA);`)
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize((viewMatrix * vec4(mix(vec3(0., 1., 0.), nA, .9), 0.)).xyz);')
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(.20, .13, marA) + espumaA * .5;')
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
          { vec3 so = reflectedLight.directSpecular; float cuanto = dot(so, vec3(.333)), cerca2 = 1. - smoothstep(90., 420., lejosA), chispa = smoothstep(.52, .86, ruA(oA * vec2(2.1, 3.7) + reloj * .9) * .6 + ruA(oA.yx * vec2(5.3, 3.1) - reloj * 1.3) * .4); // el sol en el agua son destellos sueltos, no una sábana blanca
            reflectedLight.directSpecular = so / (1. + cuanto * 2.6) * mix(.75, .38 + chispa * 1.35, cerca2); }`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          { vec3 V = normalize(cameraPosition - vM); float roce = .02 + .98 * pow(1. - max(dot(V, nA), 0.), 4.2); vec3 R = reflect(-V, nA); vec3 c = mix(cBajo, cAlto, pow(max(R.y, 0.), .55)); 
          if (hayEspejo > .5) { vec2 u = gl_FragCoord.xy / vista2; u.x += nA.x * .11; u.y += nA.z * .10 - .004; vec4 e = texture2D(espejo, clamp(vec2(u.x, 1. - u.y), .002, .998)); float dentro = smoothstep(0., .03, u.y) * smoothstep(1., .97, u.y); c = mix(c, e.rgb, e.a * dentro * .92); }
          totalEmissiveRadiance += c * roce * (.95 - .25 * turbioA * sucio) * (1. - espumaA) * (1. - noche * .25); }`); }; m.customProgramCacheKey = () => 'agua-ria';
    this.malla = new THREE.Mesh(g, m); this.malla.receiveShadow = true; this.malla.frustumCulled = false; this.malla.renderOrder = -1;
  }
  /** Dibuja el mundo del revés en una imagen pequeña. oculta: lo que no merece reflejarse. */
  reflejar(r, escena, cam, oculta) {
    const W = Math.max(256, Math.round(r.domElement.width * .5)), H = Math.max(144, Math.round(r.domElement.height * .5)); if (!this.rt || this.rt.width !== W || this.rt.height !== H) { this.rt?.dispose(); this.rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType }); this.cam ??= new THREE.PerspectiveCamera(); this.pl ??= new THREE.Plane(new THREE.Vector3(0, 1, 0), 0); }
    const y = this.malla.position.y, c = this.cam; c.copy(cam, false); c.matrixAutoUpdate = false; cam.updateMatrixWorld(); const S = new THREE.Matrix4().set(1, 0, 0, 0, 0, -1, 0, 2 * y, 0, 0, 1, 0, 0, 0, 0, 1); c.matrix.copy(S).multiply(cam.matrixWorld).multiply(new THREE.Matrix4().makeScale(1, -1, 1)); c.matrixWorld.copy(c.matrix); c.matrixWorldInverse.copy(c.matrix).invert(); c.matrixWorldAutoUpdate = false; // reflejada y vuelta a poner derecha: se lee con la v cambiada
    c.projectionMatrix.copy(cam.projectionMatrix); c.projectionMatrixInverse.copy(cam.projectionMatrixInverse); const vis = oculta.map((o) => o.visible); for (const o of oculta) o.visible = false; const cl = r.clippingPlanes, tm = r.toneMapping, au = r.shadowMap.autoUpdate, nu = r.shadowMap.needsUpdate, bg = escena.background, fg = escena.fog, ca = new THREE.Color(), al = r.getClearAlpha(); r.getClearColor(ca); this.pl.constant = -y + .05; r.clippingPlanes = [this.pl]; r.toneMapping = THREE.NoToneMapping; r.shadowMap.needsUpdate = false; escena.background = null; r.setClearColor(0, 0); const t = r.getRenderTarget(); r.setRenderTarget(this.rt); r.clear(); r.render(escena, c); r.setRenderTarget(t); r.clippingPlanes = cl; r.toneMapping = tm; r.shadowMap.autoUpdate = au; r.shadowMap.needsUpdate = nu; escena.background = bg; escena.fog = fg; r.setClearColor(ca, al); oculta.forEach((o, i) => { o.visible = vis[i]; }); this.u.espejo.value = this.rt.texture;
  }
}
