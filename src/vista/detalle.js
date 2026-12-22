// Realismo barato: manchas, suciedad y sombra al pie de las paredes, calculadas en la tarjeta gráfica sin texturas grandes.
const RUIDO = `
varying vec3 vMundo;
float azar2(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float ruido(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(azar2(i), azar2(i + vec2(1., 0.)), f.x), mix(azar2(i + vec2(0., 1.)), azar2(i + 1.), f.x), f.y); }
`;
const FORMAS = {
  // campo: matas y terrones de cerca, y menos verde fosforito
  campo: `
    float n1 = ruido(vMundo.xz * 0.045), n2 = ruido(vMundo.xz * 0.6), n3 = ruido(vMundo.xz * 2.7);
    diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(.3, .59, .11))), diffuseColor.rgb, .82) * vec3(1.02, .97, .9);
    diffuseColor.rgb *= .86 + n1 * .28;
    diffuseColor.rgb *= 1. + cerca * ((n2 - .5) * .34 + (n3 - .5) * .42);
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.28, 1.05, .72), cerca * smoothstep(.62, .8, n2) * .5);`,
  // calles: parches de asfalto y aceras con baldosas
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
    diffuseColor.rgb *= mix(.68, 1., smoothstep(-.2, 3.4, vMundo.y + (1. - pared) * 9.));`,
};

/** Añade el detalle a un material sin cambiar cómo recibe la luz. */
export function conDetalle(m, forma, ligera = false) {
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMundo; varying float vPared;')
      .replace('#include <color_vertex>', ligera ? 'vColor = vec4(color.rgb * color.rgb, 1.);' : '#include <color_vertex>')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvMundo = (modelMatrix * vec4(transformed, 1.)).xyz; vPared = 1. - abs(normal.y);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vPared;${RUIDO}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n{ float lejos = distance(vMundo, cameraPosition), cerca = 1. - smoothstep(200., 1300., lejos), pared = vPared; ${FORMAS[forma]} }`);
  };
  m.customProgramCacheKey = () => `detalle-${forma}-${ligera}`;
  return m;
}
