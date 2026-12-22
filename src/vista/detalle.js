// Realismo barato: manchas, suciedad, cristales, sombras de nubes y luces de noche, calculadas en la tarjeta gráfica sin texturas grandes.
import { CAMPOS } from './huerta.js';

/** Datos comunes a todos los materiales: el reloj, cuánto es de noche y cuánto tapan las nubes. */
export const reloj = { value: 0 }, noche = { value: 0 }, nubes = { value: 1 };

const RUIDO = `
varying vec3 vMundo; uniform float reloj, noche, nubes;
float azar2(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float ruido(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(azar2(i), azar2(i + vec2(1., 0.)), f.x), mix(azar2(i + vec2(0., 1.)), azar2(i + 1.), f.x), f.y); }
`;
const FORMAS = {
  // campo: matas y terrones de cerca, y menos verde fosforito
  campo: `
    float n1 = ruido(vMundo.xz * 0.045), n2 = ruido(vMundo.xz * 0.6), n3 = ruido(vMundo.xz * 2.7);
    diffuseColor.rgb *= .86 + n1 * .28;
    diffuseColor.rgb *= 1. + cerca * ((n2 - .5) * .3 + (n3 - .5) * .36);`,
  // calles: parches de asfalto, rodadas y aceras con baldosas
  calle: `
    float claro = smoothstep(.3, .5, diffuseColor.g), n1 = ruido(vMundo.xz * .22), n2 = ruido(vMundo.xz * 5.);
    diffuseColor.rgb *= .9 + n1 * .16 + cerca * (n2 - .5) * .2;
    vec2 b = abs(fract(vMundo.xz * .8) - .5); float muy = 1. - smoothstep(60., 330., lejos);
    diffuseColor.rgb *= 1. - claro * muy * .2 * step(.45, max(b.x, b.y));`,
  // edificios: sucio general, chorretones y sombra donde tocan el suelo
  fino: '',
  obra: `
    float n1 = ruido(vec2(vMundo.x + vMundo.z, vMundo.y * .35) * .55), n2 = ruido(vMundo.xz * 1.7 + vMundo.y * 1.3);
    diffuseColor.rgb *= 1. + (.2 + .8 * cerca) * ((n1 - .5) * .15 + (n2 - .5) * .1);
    if (vMundo.y < .3 && pared < .1) { // solares: tierra pisada con hierba que se come los bordes
      float h = ruido(vMundo.xz * .05) * .55 + ruido(vMundo.xz * .33) * .3 + ruido(vMundo.xz * 1.9) * .15 * cerca;
      diffuseColor.rgb = mix(diffuseColor.rgb * (.82 + ruido(vMundo.xz * .8) * .22), vec3(.17, .215, .07) * (.75 + n2 * .5), smoothstep(.40, .60, h) * .82); }
    diffuseColor.rgb *= mix(.62, 1., smoothstep(-.2, 3.6, vMundo.y + (1. - pared) * 9.));`,
};
// la huerta se calcula entera; el dibujo de la playa, los muelles y el casco va encima, con su recorte
const SUELO = `
  vec3 tierra = campos(vec2(vMundo.x, -vMundo.z), lejos);
  #ifdef PINTADO
    float tapa = texture2D(recorte, vUvc.xy).r; diffuseColor.rgb = mix(tierra, texture2D(pintura, vUvc.xy).rgb, tapa);
  #else
    diffuseColor.rgb = tierra;
  #endif
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(.3, .5, .2))), noche * .55);`;
// edificios: una sola pila de texturas para todo, con cristales que reflejan el cielo y se encienden de noche
const PILA = `
  vec4 tx = texture(capas, vUvc); float hueco = smoothstep(1.22, 1.36, tx.b / max(tx.r, .004)) * (1. - smoothstep(2.6, 3.4, tx.b / max(tx.r, .004))) * step(tx.g, tx.b) * step(.5, vUvc.z);
  diffuseColor.rgb *= tx.rgb;
  vec3 haciaOjo = normalize(cameraPosition - vMundo); float roce = pow(1. - abs(dot(haciaOjo, normalize(vNormalM))), 3.);
  vec3 cielo = mix(vec3(.30, .42, .55), vec3(.75, .80, .82), clamp(reflect(-haciaOjo, normalize(vNormalM)).y * .5 + .5, 0., 1.));
  diffuseColor.rgb = mix(diffuseColor.rgb, mix(tx.rgb * 1.1, cielo * (1. - noche * .95), .16 + roce * .6), hueco);`;
const LUCES = `
  if (noche > .01) { vec2 v = floor(vUvc.xy * 4.); float q = azar2(v + floor(vMundo.xz / 23.) * 3.7 + vUvc.z);
    totalEmissiveRadiance += hueco * step(1. - .42 * noche, q) * mix(vec3(1., .42, .10), vec3(1., .60, .24), fract(q * 37.)) * .8 * noche; }`;

/** Añade el detalle a un material sin cambiar cómo recibe la luz. «mas» trae las texturas de la huerta pintada o de los edificios. */
export function conDetalle(m, forma, ligera = false, mas = null) {
  const pila = !!mas?.capas, suelo = forma === 'huerta', uv = pila || (suelo && mas);
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { reloj, noche, nubes }); for (const [k, t] of Object.entries(mas ?? {})) s.uniforms[k] = { value: t };
    const nm = pila ? 'varying vec3 vNormalM;' : '';
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vMundo; varying float vPared; ${uv ? 'varying vec3 vUvc;' : ''}${nm}`)
      .replace('#include <color_vertex>', ligera ? 'vColor = vec4(color.rgb * color.rgb, 1.);' : '#include <color_vertex>')
      .replace('#include <project_vertex>', `#include <project_vertex>\nvMundo = (modelMatrix * vec4(transformed, 1.)).xyz; vPared = 1. - abs(normal.y); ${pila ? 'vUvc = vec3(uv, floor(color.a * 255. + .5)); vNormalM = normal;' : uv ? 'vUvc = vec3(uv, 0.);' : ''}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vPared;${RUIDO}${uv ? 'varying vec3 vUvc;' : ''}${nm}${pila ? 'uniform mediump sampler2DArray capas;' : ''}${suelo ? `${mas ? '\n#define PINTADO\nuniform sampler2D pintura, recorte;' : ''}${CAMPOS}` : ''}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\nfloat lejos = distance(vMundo, cameraPosition), cerca = 1. - smoothstep(200., 1300., lejos), pared = vPared; ${pila ? PILA : ''}${suelo ? SUELO : ''}
 { ${FORMAS[suelo ? 'campo' : forma]} }`)
      .replace('#include <emissivemap_fragment>', pila ? LUCES : '')
      // las nubes pasan despacio y dejan manchas de sombra
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        { vec2 q = vMundo.xz * .0011 + vec2(reloj * .0052, reloj * .0021); float t = smoothstep(.56, .78, ruido(q) * .62 + ruido(q * 2.3 + 9.) * .3 + ruido(q * 6.) * .1); reflectedLight.directDiffuse *= 1. - .48 * t * nubes; }`);
  };
  m.customProgramCacheKey = () => `detalle-${forma}-${ligera}-${pila}-${!!mas}`;
  return m;
}
