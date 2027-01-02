// Sombras con el borde liso. Las de serie giran las muestras al azar en cada punto y dejan el borde granulado.
import { ShaderChunk } from 'three';

const k = 'shadowmap_pars_fragment', t = ShaderChunk[k], a = t.indexOf('vec2 texelSize = vec2( 1.0 ) / shadowMapSize;'), b = t.indexOf(') * 0.2;', a);
// filtro de tienda de campaña: 4 lecturas (sombra fina) o 9 (sombra suave, en los niveles altos), siempre en el mismo sitio
if (a > 0 && b > a) ShaderChunk[k] = `${t.slice(0, a)}
  vec2 tx = 1. / shadowMapSize, uv = shadowCoord.xy * shadowMapSize, ba = floor(uv + .5), st = uv + .5 - ba; ba = (ba - .5) * tx;
  #define S_(x, y) texture(shadowMap, vec3(ba + vec2(x, y) * tx, shadowCoord.z))
  if (shadowRadius < 1.5) {
    vec2 u = vec2(3. - 2. * st.x, 1. + 2. * st.x), v = vec2(3. - 2. * st.y, 1. + 2. * st.y), x = vec2((2. - st.x) / u.x - 1., st.x / u.y + 1.), y = vec2((2. - st.y) / v.x - 1., st.y / v.y + 1.);
    shadow = (u.x * v.x * S_(x.x, y.x) + u.y * v.x * S_(x.y, y.x) + u.x * v.y * S_(x.x, y.y) + u.y * v.y * S_(x.y, y.y)) / 16.;
  } else {
    vec3 u = vec3(4. - 3. * st.x, 7., 1. + 3. * st.x), v = vec3(4. - 3. * st.y, 7., 1. + 3. * st.y), x = vec3((3. - 2. * st.x) / u.x - 2., (3. + st.x) / u.y, st.x / u.z + 2.), y = vec3((3. - 2. * st.y) / v.x - 2., (3. + st.y) / v.y, st.y / v.z + 2.);
    shadow = (v.x * (u.x * S_(x.x, y.x) + u.y * S_(x.y, y.x) + u.z * S_(x.z, y.x)) + v.y * (u.x * S_(x.x, y.y) + u.y * S_(x.y, y.y) + u.z * S_(x.z, y.y)) + v.z * (u.x * S_(x.x, y.z) + u.y * S_(x.y, y.z) + u.z * S_(x.z, y.z))) / 144.;
  }
  #undef S_
${t.slice(b + ') * 0.2;'.length)}`;
