// Realismo barato: manchas, suciedad, cristales, sombras de nubes y luces de noche, calculadas en la tarjeta gráfica sin texturas grandes.
import { Color } from 'three';
import { CAMPOS } from './huerta.js';

/** Datos comunes a todos los materiales: el reloj, cuánto es de noche y cuánto tapan las nubes. */
export const reloj = { value: 0 }, noche = { value: 0 }, nubes = { value: 1 };
/** Modo realista: relieve, reflejos del cielo y suelo con grano. «vivos» son los materiales que hay que rehacer al cambiar. */
export const realista = { si: false, pleno: false, fino: false }, cielo = { alto: { value: null }, bajo: { value: null }, luz: { value: null }, de: { value: null } };
const vivos = new Set();
/** El arrozal cambia con el año: agua en invierno, barro en primavera, verde en verano y oro en septiembre. a: la mata; b: entre mata y mata. */
export const arroz = { a: { value: new Color('#86a05e') }, b: { value: new Color('#7f9f96') } };
const ANYO = [['#7e979d', '#6f8b93'], ['#87939a', '#7b8a88'], ['#8b7a5b', '#7a6a4d'], ['#93805c', '#826f4e'], ['#7c958c', '#6d8d92'], ['#6f9a55', '#6c8f7a'], ['#5f9738', '#5b8c42'], ['#6b9b38', '#5f8d38'], ['#c0a54a', '#a99044'], ['#a6925f', '#8f7c50'], ['#7d8f8b', '#6f8789'], ['#7a959d', '#6b8993']].map((l) => l.map((c) => new Color(c)));
export function sembrarArroz(u) { const m = ((u % 12) + 12) % 12, i = Math.floor(m), t = m - i; for (const [k, n] of [['a', 0], ['b', 1]]) arroz[k].value.copy(ANYO[i][n]).lerp(ANYO[(i + 1) % 12][n], t); }
/** pleno: luz y color de película. fino: suelo vivo y ventanas con fondo, también en Ultra. */
export function ponRealista(si, pleno = false, fino = pleno) { if (realista.si === si && realista.pleno === pleno && realista.fino === fino) return; realista.pleno = pleno; realista.fino = fino; realista.si = si; for (const m of vivos) { marca(m); m.needsUpdate = true; } }
const marca = (m) => { m.defines ??= {}; if (realista.si) m.defines.REALISTA = realista.fino ? 2 : 1; else delete m.defines.REALISTA; };

const RUIDO = `
varying vec3 vMundo; varying vec3 vNormalM; uniform float reloj, noche, nubes; uniform vec3 cAlto, cBajo, cLuz, cDe; float cristal = 0., relieve = 0., brillo = 0.;
float vidrio(vec3 c) { float k = c.b / max(c.r, .004); return step(1.27, k) * step(k, 3.) * step(c.g, c.b); }
float azar2(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float ruido(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(azar2(i), azar2(i + vec2(1., 0.)), f.x), mix(azar2(i + vec2(0., 1.)), azar2(i + 1.), f.x), f.y); }
`;
// solo en el modo realista: grano, tejas, manchas y altura del relieve, en metros
const REAL = `
#ifdef REALISTA
  float fino1 = 1. - smoothstep(70., 420., lejos), fino2 = 1. - smoothstep(25., 160., lejos); vec3 nM = normalize(vNormalM); relieve = 0.; brillo = 0.;
  { float lum = dot(diffuseColor.rgb, vec3(.3, .55, .15)); vec2 pl = abs(nM.y) > .5 ? vMundo.xz : vec2(dot(vMundo.xz, vec2(-nM.z, nM.x)), vMundo.y);
    vec2 pr = mat2(.8, .6, -.6, .8) * pl, ps = mat2(.34, .94, -.94, .34) * pl; // lo más fino que un punto de pantalla se apaga: si no, dibuja rayas
    float punto = max(length(dFdx(vMundo)), length(dFdy(vMundo))); vec3 cabe = 1. - smoothstep(vec3(.12), vec3(.42), punto * vec3(3.1, 9.7, 31.)); fino1 *= cabe.x; fino2 *= cabe.y;
    float g1 = mix(.5, ruido(pr * 3.1), cabe.x), g2 = mix(.5, ruido(ps * 9.7 + 5.), cabe.y), g3 = mix(.5, ruido(pr * 31.), cabe.z);
    if (abs(nM.y) > .93 && vMundo.y < 1.2) { // suelo: hierba, terrones y piedrecillas
      float hierba = smoothstep(.0, .05, diffuseColor.g - max(diffuseColor.r, diffuseColor.b) * .93); float mata = ruido(ps * 1.3) * .45 + g1 * .3 + ruido(pr * 5.3 + 7.) * .25;
      vec3 seca = vec3(dot(diffuseColor.rgb, vec3(.45, .45, .1))) * vec3(1.12, 1., .62);
      diffuseColor.rgb = mix(diffuseColor.rgb, seca, hierba * (.25 + .55 * smoothstep(.35, .75, ruido(pr * .09) * .6 + ruido(ps * .41) * .4)));
      diffuseColor.rgb *= 1. + fino1 * ((mata - .5) * .8 + (g2 - .5) * .4) + fino2 * (g3 - .5) * .5;
      relieve = fino1 * (mata * .10 + g2 * .035) * (.35 + hierba) + fino2 * g3 * .012;
      { vec2 sl = mat2(.8, .6, -.6, .8) * normalize(cDe.xz + 1e-4); float em = (g1 - ruido((pr + sl * .13) * 3.1)) * 1.1 * cabe.x + (ruido(pr * 7.3 + 3.) - ruido((pr + sl * .055) * 7.3 + 3.)) * .9 * cabe.y; diffuseColor.rgb *= 1. + fino1 * clamp(em, -.45, .45) * (.55 + .45 * hierba); } // cada bulto, con su lado al sol y su lado en sombra
      float terroso = smoothstep(.24, .42, 1. - diffuseColor.b / max(max(diffuseColor.r, diffuseColor.g), .004)) * (1. - hierba) * (1. - smoothstep(300., 900., lejos));
      if (terroso > .03) { // tierra: arcilla y polvo, rodadas, terrones y piedras sueltas
        float lt = dot(diffuseColor.rgb, vec3(.4, .45, .15)), M1 = ruido(pr * .055 + 21.) * .6 + ruido(ps * .19 + 2.) * .4, M2 = ruido(ps * .47 + 31.), M3 = ruido(pr * 1.7 + 13.);
        vec3 tono = mix(vec3(1.34, .92, .58), vec3(1.10, 1.02, .82), smoothstep(.34, .62, M1)) * lt; tono = mix(tono, vec3(1.0, .88, .66) * lt * .62, smoothstep(.56, .74, M2 * .65 + M1 * .35) * .7); // charcos secos y tierra removida
        diffuseColor.rgb = mix(diffuseColor.rgb, tono * (.80 + .40 * M3), terroso * .85); relieve += terroso * fino1 * M3 * .05;
        #ifdef SOLAR
        { float s0 = ruido(vMundo.xz * .021 + 5.), an = abs(s0 - .5) / max(length(vec2(ruido(vMundo.xz * .021 + vec2(5.02, 5.)) - s0, ruido(vMundo.xz * .021 + vec2(5., 5.02)) - s0)) * 1.05, .004); // metros hasta la senda
          float senda = 1. - smoothstep(1.3, 2.3, an + (M3 - .5) * .9), rueda = smoothstep(.45, .1, abs(an - .85)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.18, 1.03, .80) * lt * (1.05 - .28 * rueda + .16 * (M3 - .5)), senda * terroso * .85); relieve -= senda * rueda * fino1 * .04; }
        #endif
        for (int i = 0; i < 2; i++) { vec2 gp = (i == 0 ? pr * .9 : ps * 2.6), ce = floor(gp); float a1 = azar2(ce + 7.), a2 = azar2(ce + 19.); vec2 dd = fract(gp) - .5 - (vec2(a1, a2) - .5) * .5; float rr = .10 + .16 * fract(a1 * 7.3), pie = step(i == 0 ? .86 : .68, a2) * (1. - smoothstep(rr * .75, rr, length(dd * vec2(1., 1.25)))) * terroso * (i == 0 ? fino1 : fino2);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.44, .40, .33) * (.6 + .7 * a1), pie * .8); relieve += pie * (i == 0 ? .10 : .04); }
      }
      { // tierra de verdad: seca y húmeda, terrones, rodadas y piedras sueltas
        float hay = smoothstep(.20, .40, 1. - diffuseColor.b / max(diffuseColor.r, .004)) * smoothstep(1.02, .90, diffuseColor.g / max(diffuseColor.r, .004));
        if (hay > .01) {
          float ve = 1. - smoothstep(380., 1500., lejos), hu = ruido(pr * .055 + 21.) * .55 + ruido(ps * .21 + 4.) * .3 + ruido(pr * .8) * .15, te = ruido(ps * 1.9 + 31.), t2 = mix(.5, ruido(pr * 6.3 + 13.), cabe.x);
          vec3 seca2 = diffuseColor.rgb * vec3(1.16, 1.12, 1.04), moja = diffuseColor.rgb * vec3(.62, .55, .47);
          diffuseColor.rgb = mix(diffuseColor.rgb, mix(moja, seca2, smoothstep(.36, .62, hu)), hay * ve * .8);
          float terron = smoothstep(.48, .72, te * .55 + t2 * .45); diffuseColor.rgb *= 1. + hay * fino1 * (terron - .4) * .30; relieve += hay * fino1 * terron * .05;
          float via = (ps.x + (ruido(pr * .035) - .5) * 26.) / 34., ro = abs(fract(via) - .5) * 34., paso_ = smoothstep(.50, .20, abs(ro - .85)) * smoothstep(.50, .66, ruido(vec2(floor(via) * 7.3, ps.y * .018))); // rodadas de carro
          diffuseColor.rgb *= 1. - hay * ve * paso_ * .26; relieve -= hay * fino1 * paso_ * .05;
          vec2 ce = floor(pr * 1.7), en = fract(pr * 1.7) - .5; float az3 = azar2(ce + 17.), ra_ = .10 + .16 * fract(az3 * 57.); vec2 des = vec2(fract(az3 * 13.), fract(az3 * 29.)) * .5 - .25;
          float pie = step(.80, az3) * smoothstep(ra_, ra_ * .6, length((en - des) * vec2(1., 1.35))) * fino1; // piedras
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.36, .32, .26) * (.65 + .7 * fract(az3 * 91.)), hay * pie * .85); relieve += hay * pie * .09;
        }
      }
      #if REALISTA > 1
      { // suelo vivo: corros de hierba alta con su lado en sombra, calvas de tierra y piedra suelta
        float alto_ = max(diffuseColor.r, diffuseColor.g), tierra = smoothstep(.22, .42, 1. - diffuseColor.b / max(alto_, .004)), campo_ = tierra * smoothstep(.78, .98, diffuseColor.g / max(diffuseColor.r, .004)), G = ruido(pr * .031 + 3.) * .5 + ruido(ps * .13) * .3 + ruido(pr * .55) * .2, m1 = ruido(ps * .9 + 11.), m2 = ruido(pr * 2.3 + 4.), medio = 1. - smoothstep(260., 1100., lejos), mata2 = smoothstep(.44, .66, m1 * .6 + m2 * .4);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.055, .085, .022) * (.7 + m2 * .7), campo_ * medio * mata2 * smoothstep(.40, .62, G) * .72);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.27, .20, .12) * (.7 + .6 * m2), tierra * medio * smoothstep(.60, .78, 1. - G) * .55);
        diffuseColor.rgb *= 1. + medio * (m1 - .5) * mix(.14, .42, tierra); relieve += fino1 * mata2 * .22 * campo_;
      }
      #endif
    } else if (nM.y > .25 && nM.y < .985 && diffuseColor.r > diffuseColor.b * 1.7) { // tejado de teja árabe
      vec2 baja = normalize(nM.xz + 1e-4); float x = dot(vMundo.xz, vec2(-baja.y, baja.x)) / .23, y = dot(vMundo.xz, baja) / .38; vec2 id = vec2(floor(x), floor(y)); float az2 = azar2(id);
      float lomo = abs(sin(x * 3.1416)), junta = fract(y);
      float n = ruido(vMundo.xz * .35); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(.42, .5, .08))) * vec3(1.18, .93, .72), .42 + .25 * n);
      diffuseColor.rgb *= mix(1., (.72 + az2 * .5) * mix(.5, 1.12, lomo) * mix(.72, 1., smoothstep(0., .16, junta)), fino1); diffuseColor.rgb *= .78 + n * .42;
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.17, .17, .10), smoothstep(.62, .85, ruido(vMundo.xz * 1.1) * .6 + n * .4) * .45); // liquen
      relieve = fino1 * (lomo * .055 + (1. - junta) * .025);
    } else { // paredes: revoco, desconchones y churretes
      float ch = ruido(vec2(pl.x * 1.7, pl.y * .16)), manch = ruido(pl * .42 + 3.);
      diffuseColor.rgb *= .92 + .15 * manch; diffuseColor.rgb *= 1. - .09 * smoothstep(.55, .85, ch); diffuseColor.rgb *= 1. + fino1 * (g2 - .5) * .16 + fino2 * (g3 - .5) * .14;
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(.34, .52, .14))) * vec3(1.04, 1., .92), .36);
      relieve = fino1 * g1 * .012 + fino2 * g3 * .005;
      brillo = smoothstep(.02, .10, diffuseColor.b - diffuseColor.r) * step(diffuseColor.r, .12); // cristales y azulejo azul
    } }
#endif
`;
// en los demás modos basta con quitar chillones: verdes de huerta y tejas cocidas, sin coste apreciable
const TONO = `
#ifndef REALISTA
  { float lu = dot(diffuseColor.rgb, vec3(.3, .55, .15)), ve = clamp((diffuseColor.g - max(diffuseColor.r, diffuseColor.b)) * 6., 0., 1.), te = clamp((diffuseColor.r - diffuseColor.g * 1.7) * 3., 0., 1.);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(lu) * vec3(1.10, 1.06, .70), ve * .34); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(lu) * vec3(1.32, .92, .72), te * .30); }
#endif
`;
// inclina la luz según la altura del relieve
const BULTO = `
#ifdef REALISTA
  { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition); vec3 R1 = cross(sy, normal), R2 = cross(normal, sx); float det = dot(sx, R1);
    vec3 gr = sign(det) * (dFdx(relieve) * R1 + dFdy(relieve) * R2); gr *= min(1., (abs(normalize(vNormalM).y) > .93 ? .05 : .8) * abs(det) / max(length(gr), 1e-9)); /* con el sol bajo, un terrón empinado salía negro */ normal = normalize(abs(det) * normal - gr * 1.15); }
#endif`;
const REFLEJO = `
#ifdef REALISTA
  { vec3 V = normalize(cameraPosition - vMundo), N = normalize(vNormalM); if (dot(N, V) < 0.) N = -N; vec3 R = reflect(-V, N); float roce = pow(1. - max(dot(N, V), 0.), 4.);
    float luzDa = clamp(dot(reflectedLight.directDiffuse, vec3(1.)) / (dot(diffuseColor.rgb, vec3(1.)) + .02) * .7, 0., 1.);
    vec3 cl = mix(cBajo, cAlto, pow(max(R.y, 0.), .5)); if (R.y < 0.) cl = mix(cBajo * .55, vec3(.10, .10, .07) * (1. - noche * .8), min(1., -R.y * 5.));
    float vid = max(brillo, cristal); reflectedLight.indirectDiffuse *= 1. - vid * .5; reflectedLight.directDiffuse *= 1. - vid * .6;
    totalEmissiveRadiance += vid * (cl * (.16 + .75 * roce) + cLuz * pow(max(dot(R, normalize(cDe)), 0.), 180.) * 9. * luzDa);
    totalEmissiveRadiance += (1. - vid) * cl * roce * .07; }
#endif`;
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
  #ifdef SOLAR
  { float bo = min((1. - abs(vUvc.x)) * 20., (1. - vUvc.y) * 53.), co = ruido(vMundo.xz * .16) * .5 + ruido(vMundo.xz * .55 + 9.) * .3 + ruido(vMundo.xz * 2.4) * .2; if (bo < (co - .12) * 11.) discard; }
  #endif
  vec4 tx = texture(capas, vUvc, vPared < .1 && vMundo.y < 1.2 ? 1.6 : 0.); // los surcos finos del suelo, ya mezclados: si no, salen a puntos
  #ifdef REALISTA
  { // las ventanas están hundidas en la pared: se ve la jamba al mirar de lado y el sol deja sombra dentro
    vec3 mx = dFdx(vMundo), my = dFdy(vMundo), nP = normalize(vNormalM); vec2 ux = dFdx(vUvc.xy), uy = dFdy(vUvc.xy); float de_ = ux.x * uy.y - uy.x * ux.y, hondo = (vUvc.z > 2.5 && vUvc.z < 3.5 ? .45 : .3) * (1. - smoothstep(180., 420., lejos));
    if (vUvc.z > .5 && abs(nP.y) < .3 && hondo > .01 && abs(de_) > 1e-12 && vidrio(tx.rgb) > .5) {
      vec3 T = (mx * uy.y - my * ux.y) / de_, B = (my * ux.x - mx * uy.x) / de_, ojo = normalize(vMundo - cameraPosition); T /= dot(T, T); B /= dot(B, B); if (dot(nP, ojo) > 0.) nP = -nP;
      vec3 d = ojo / max(.18, -dot(ojo, nP)) * hondo; vec3 q = vec3(vUvc.xy + vec2(dot(d, T), dot(d, B)), vUvc.z); tx = textureGrad(capas, q, ux, uy);
      if (vidrio(tx.rgb) < .5) tx.rgb *= .62; else { vec3 s = normalize(cDe); float f = dot(s, nP); if (f > .02) { s = s / max(.12, f) * hondo; q.xy += vec2(dot(s, T), dot(s, B)); if (vidrio(textureGrad(capas, q, ux, uy).rgb) < .5) tx.rgb *= .5; } }
    }
  }
  #endif
  float hueco = smoothstep(1.22, 1.36, tx.b / max(tx.r, .004)) * (1. - smoothstep(2.6, 3.4, tx.b / max(tx.r, .004))) * step(tx.g, tx.b) * step(.5, vUvc.z);
  diffuseColor.rgb *= tx.rgb;
  vec3 haciaOjo = normalize(cameraPosition - vMundo); float roce = pow(1. - abs(dot(haciaOjo, normalize(vNormalM))), 3.); cristal = hueco;
  vec3 cielo = mix(vec3(.30, .42, .55), vec3(.75, .80, .82), clamp(reflect(-haciaOjo, normalize(vNormalM)).y * .5 + .5, 0., 1.));
  diffuseColor.rgb = mix(diffuseColor.rgb, mix(tx.rgb * 1.1, cielo * (1. - noche * .95), .16 + roce * .6), hueco);`;
const LUCES = `
  #if defined(REALISTA) && REALISTA > 1
  #define REAL_N 1.
  #else
  #define REAL_N 0.
  #endif
  if (noche > .01) { vec2 v = floor(vUvc.xy * 4.); float q = azar2(v + floor(vMundo.xz / 23.) * 3.7 + vUvc.z);
    totalEmissiveRadiance += hueco * step(1. - .42 * noche, q) * mix(vec3(1., .42, .10), vec3(1., .60, .24), fract(q * 37.)) * (.8 + .1 * REAL_N) * noche; }`;

/** Añade el detalle a un material sin cambiar cómo recibe la luz. «mas» trae las texturas de la huerta pintada o de los edificios. */
/** El suelo no se pinta donde hay una boca de túnel: la boca lo marca antes. */
export const conHoyos = (m) => Object.assign(m, { stencilWrite: true, stencilRef: 1, stencilFunc: 517 }); // 517: «distinto de»
export function conDetalle(m, forma, ligera = false, mas = null) {
  const pila = !!mas?.capas, suelo = forma === 'huerta', uv = pila || (suelo && mas);
  vivos.add(m); marca(m); m.addEventListener('dispose', () => vivos.delete(m));
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { reloj, noche, nubes, cAlto: cielo.alto, cBajo: cielo.bajo, cLuz: cielo.luz, cDe: cielo.de, arrozA: arroz.a, arrozB: arroz.b }); for (const [k, t] of Object.entries(mas ?? {})) s.uniforms[k] = { value: t };
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vMundo; varying float vPared; varying vec3 vNormalM; ${uv ? 'varying vec3 vUvc;' : ''}`)
      .replace('#include <color_vertex>', ligera ? 'vColor = vec4(color.rgb * color.rgb, 1.);' : '#include <color_vertex>')
      .replace('#include <project_vertex>', `#include <project_vertex>\nvMundo = (modelMatrix * vec4(transformed, 1.)).xyz; vPared = 1. - abs(normal.y); vNormalM = mat3(modelMatrix) * normal; ${pila ? 'vUvc = vec3(uv, floor(color.a * 255. + .5));' : uv ? 'vUvc = vec3(uv, 0.);' : ''}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vPared;${RUIDO}${uv ? 'varying vec3 vUvc;' : ''}${pila ? 'uniform mediump sampler2DArray capas;' : ''}${suelo ? `${mas ? '\n#define PINTADO\nuniform sampler2D pintura, recorte;' : ''}${CAMPOS}` : ''}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\nfloat lejos = distance(vMundo, cameraPosition), cerca = 1. - smoothstep(200., 1300., lejos), pared = vPared; ${pila ? PILA : ''}${suelo ? SUELO : ''}
 { ${FORMAS[suelo ? 'campo' : forma]} }${TONO}${REAL}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>${BULTO}`)
      .replace('#include <emissivemap_fragment>', pila ? LUCES : '')
      // las nubes pasan despacio y dejan manchas de sombra
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        { vec2 q = vMundo.xz * .0011 + vec2(reloj * .0052, reloj * .0021); float t = smoothstep(.56, .78, ruido(q) * .62 + ruido(q * 2.3 + 9.) * .3 + ruido(q * 6.) * .1); reflectedLight.directDiffuse *= 1. - .48 * t * nubes; }${REFLEJO}`);
  };
  m.customProgramCacheKey = () => `detalle-${forma}-${ligera}-${pila}-${!!mas}-${realista.si}-${realista.fino}`;
  return m;
}
