// La última pasada de la imagen: quita los dientes de sierra y la lleva al tamaño de la pantalla, sin que se noten los puntos.
import * as THREE from 'three';
import { FXAAShader } from 'three/addons/shaders/FXAAShader.js';

const VERT = 'varying vec2 vUv; void main() { vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }';
/** Para revelar en un lienzo intermedio: la cuenta de luz que usa el dibujante ahora y el paso a colores de pantalla. */
export const revelado = (r) => ({
  cabeza: '#include <tonemapping_pars_fragment>\n',
  cuerpo: `gl_FragColor = vec4(${r.toneMapping === THREE.AgXToneMapping ? 'AgXToneMapping' : 'ACESFilmicToneMapping'}(gl_FragColor.rgb), 1.); gl_FragColor = sRGBTransferOETF(gl_FragColor);`,
});

export class Pulido {
  /** W, H: lo que mide la imagen dibujada. k: cuántas veces más fina es que la pantalla (1,5 o 2 en Ultra; menos de 1 si el equipo va justo). */
  constructor(r, W, H, k = 1) {
    this.r = r; this.lienzo = new THREE.WebGLRenderTarget(W, H, { depthBuffer: false });
    const px = new THREE.Vector2(1 / W, 1 / H), s = FXAAShader.fragmentShader.replace('_SubpixelBlending = 1.0', '_SubpixelBlending = 0.75'), corte = s.lastIndexOf('void main');
    // con más puntos que la pantalla se promedian cuatro; con menos, se amplía con curva suave y un punto de nitidez
    const main = k > 1.2 ? `vec2 q = resolution * ${(k * 0.25).toFixed(3)}; gl_FragColor = (ApplyFXAA(tDiffuse, resolution, vUv + q * vec2(.5, 1.)) + ApplyFXAA(tDiffuse, resolution, vUv + q * vec2(-1., .5)) + ApplyFXAA(tDiffuse, resolution, vUv + q * vec2(1., -.5)) + ApplyFXAA(tDiffuse, resolution, vUv + q * vec2(-.5, -1.))) * .25;`
      : `vec4 c = ApplyFXAA(tDiffuse, resolution, vUv); ${k < 0.97 ? `vec2 q = resolution; vec3 a = texture2D(tDiffuse, vUv + vec2(q.x, 0.)).rgb, b = texture2D(tDiffuse, vUv - vec2(q.x, 0.)).rgb, d = texture2D(tDiffuse, vUv + vec2(0., q.y)).rgb, e = texture2D(tDiffuse, vUv - vec2(0., q.y)).rgb;
        vec3 mi = min(c.rgb, min(min(a, b), min(d, e))), ma = max(c.rgb, max(max(a, b), max(d, e))); c.rgb = clamp(c.rgb + (c.rgb - (a + b + d + e) * .25) * .55, mi, ma);` : ''} gl_FragColor = c;`;
    this.m = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: `${s.slice(0, corte)}void main() { ${main} gl_FragColor.a = 1.; }`, uniforms: { tDiffuse: { value: this.lienzo.texture }, resolution: { value: px } }, depthTest: false, depthWrite: false, toneMapped: false });
  }

  dispose() { this.lienzo.dispose(); this.m.dispose(); }
}
