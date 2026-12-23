import { SERVICIOS } from './economia.js';
// Orden público: delincuencia, disturbios, policía y los que hacen el trabajo sucio.
// La delincuencia sale de la desigualdad, el paro y las chabolas. La policía la tapa; el barrio la cura. Nada de esto sale gratis.
const limitar = (v, a, b) => Math.max(a, Math.min(b, v));

export const PALANCAS = {
  policia: { nombre: 'Policía', niveles: [['Los justos', 'Cuatro guardias y un silbato.'], ['De barrio', 'Se conocen a la gente por su nombre.'], ['Reforzada', 'Más coches, más patrullas, más gasto.'], ['Antidisturbios', 'Furgones en cada esquina. Impone, y asusta.']], coste: [0, 0.011, 0.026, 0.046] },
  mando: { nombre: 'Órdenes que tiene', niveles: [['Hablar primero', 'Las protestas duran más y acaban mejor.'], ['Mantener el orden', 'Ni blandos ni brutos.'], ['Mano dura', 'Las calles se vacían rápido. Hay heridos, y nadie lo olvida.']] },
  foco: { nombre: 'A quién vigila', niveles: [['A los delincuentes', 'Baja el crimen de verdad.'], ['Las protestas', 'Las huelgas duran la mitad. El crimen, a su aire.'], ['A los sindicatos', 'Se organizan menos. En Europa toman nota.']] },
  barrio: { nombre: 'Plan de barrios', niveles: [['Nada', 'Que se busquen la vida.'], ['Talleres y becas', 'Los chavales tienen algo mejor que hacer.'], ['Plan a fondo', 'Trabajo, deporte y ayudas donde más falta hacen.']], coste: [0, 0.014, 0.032] },
  para: { nombre: 'Los «incontrolados»', niveles: [['Perseguirlos', 'La ley es para todos.'], ['Mirar a otro lado', 'Tú no sabes nada. Reparten palizas a quien protesta.'], ['Pagarles a escondidas', 'Rompen huelgas y asustan a cualquiera. Todo queda apuntado en algún papel.']], coste: [0, 0, 0.012] },
};
export const nuevoOrden = () => ({ crimen: 6, abusos: 0, policia: 0, mando: 1, foco: 0, barrio: 0, para: 0, heridos: 0 });
export const costeOrden = (P) => ['policia', 'barrio', 'para'].reduce((s, k) => s + P.pob * PALANCAS[k].coste[P.orden[k]], 0);
export const tensionCalle = (P) => limitar(P.orden.crimen * 0.45 + P.lucha.malestar * 0.55, 0, 100);
export const comoCalle = (v) => (v < 22 ? 'Tranquila' : v < 38 ? 'Inquieta' : v < 55 ? 'Tensa' : v < 72 ? 'Encendida' : 'A punto de reventar');

/** Lo que la calle le hace al resto de la ciudad. */
export function efectosOrden(P, clave) {
  const c = P.orden.crimen;
  if (clave === 'calidad') return -Math.max(0, c - 10) * 0.16 - (P.orden.policia === 3 ? 1.5 : 0) + P.orden.barrio * 0.6;
  if (clave === 'ventas') return 1 - Math.max(0, c - 14) * 0.004;
  if (clave === 'turismo') return -Math.max(0, c - 25) * 0.8;
}

export function pegaOrden(P, k, v) {
  if (!P.abierto('orden')) return 'Todavía no toca';
  if (P.influencia < 4) return 'Te faltan puntos de política: 4';
  return P.orden[k] === v ? 'Ya está así' : '';
}
export function cambiarOrden(P, k, v) {
  const mal = pegaOrden(P, k, v); if (mal) return mal;
  P.gastar('politica', 4); P.orden[k] = v; return '';
}

const sedes = (P, s) => Object.entries(P.sedes).reduce((t, [k, n]) => t + Math.max(0, (SERVICIOS[k].crimen ?? 0) * s) * 8 * Math.min(4, n), 0);
/** Por qué hay la delincuencia que hay: [causa, puntos]. */
export function causas(P) {
  const O = P.orden, a = P.anyo(), V = P.vida;
  return [
    ['Lo de siempre', 5], ['Desigualdad', Math.max(0, V.gini - 0.33) * 260], ['Paro', Math.max(0, P.paro - 5) * 1.2], ['Familias que no llegan', Math.max(0, V.ahogo - 12) * 0.35],
    ['Chabolas', ((P.chabolas[0] + P.chabolas[1]) / Math.max(300, P.pob)) * 90], ['Corrupción', P.corrupcion * 0.08], ['La heroína', a >= 1979 && a <= 1993 ? 8 : 0], ['Incontrolados sueltos', O.para * 4],
    ['Policía', -[0, 6, 11, 15][O.policia] * (O.foco ? 0.55 : 1)], ['Plan de barrios', -[0, 6, 12][O.barrio]], ['Comisarías y juzgados', -Math.min(12, sedes(P, 1))], ['Casinos', sedes(P, -1)],
  ].filter(([, v]) => Math.abs(v) >= 0.5);
}

export function cerrarOrden(P) {
  const O = P.orden, L = P.lucha;
  O.crimen = limitar(O.crimen + (Math.max(2, causas(P).reduce((s, [, v]) => s + v, 0)) - O.crimen) * 0.07, 0, 100);
  O.abusos = limitar(O.abusos - 0.35 + (O.mando === 2 ? 0.25 + O.policia * 0.2 : 0) + [0, 0.8, 1.9][O.para] + (O.foco === 2 ? 0.35 : 0), 0, 100);
  // tapar no es curar: el miedo calla la calle, pero el rencor se queda
  L.malestar = limitar(L.malestar - [0, 0.5, 1.1][O.para] - (O.mando === 2 ? 0.4 : 0) + O.abusos * 0.022 + (O.mando === 0 ? -0.25 : 0), 0, 100);
  if (O.foco === 2) L.organizados = limitar(L.organizados - 0.8, 0, 100);
  if (O.para) L.organizados = limitar(L.organizados - O.para * 0.5, 0, 100);
  if (O.abusos > 25) { P.exterior.europa = limitar(P.exterior.europa - 0.25, 0, 100); P.grupos.vecinos = limitar(P.grupos.vecinos - 0.2, 0, 100); }
  if (O.foco === 1) for (const m of P.mods) if (m.nombre === 'Huelga' && m.meses > 1) m.meses--;
}

const mod = (n, meses, m) => [n, meses, m], coste = (P, n) => Math.round((n * (1 + P.pob / 7000)) / 10) * 10;
const luego = (P) => P.abierto('orden');

export const DISTURBIOS = [
  { id: 'o_robos', de: 'orden', tipo: 'basado', peso: (P) => P.orden.crimen / 9, cuando: (P) => luego(P) && P.orden.crimen > 20, titulo: 'Rejas en los escaparates',
    con: (P) => ({ texto: `Los tenderos cierran antes de que anochezca. ${P.vida.gini > 0.39 ? 'En una acera hay hambre y en la otra, joyerías.' : 'Dicen que nunca habían visto tantos robos.'}`, op: [
      { t: `Trabajo para los chavales del barrio (${coste(P, 320)})`, e: { dinero: -coste(P, 320), crimen: -9, malestar: -4, vecinos: 5 } }, { t: `Patrullas de noche (${coste(P, 180)})`, e: { dinero: -coste(P, 180), crimen: -6, comercio: 6 } }, { t: 'Que pongan rejas', e: { comercio: -8, crimen: 4 } }] }) },
  { id: 'o_banda', de: 'orden', tipo: 'inventado', peso: (P) => P.orden.crimen / 10, cuando: (P) => luego(P) && P.orden.crimen > 30 && P.pob > 2500, titulo: 'Alguien cobra por la «protección»',
    con: (P) => ({ texto: 'Una banda pasa cada viernes por los talleres del puerto. Quien no paga amanece sin género. Uno de los tuyos sale en la foto con ellos.', op: [
      { t: `Investigar hasta el final (${coste(P, 380)})`, e: { dinero: -coste(P, 380), crimen: -14, corrupcion: -8, influencia: -8, empresa: 5 } }, { t: 'Redada con mucha prensa', e: { crimen: -5, madrid: 3, comercio: 3 } }, { t: 'Llegar a un acuerdo', e: { corrupcion: 14, crimen: 8, dinero: coste(P, 250) } }] }) },
  { id: 'o_noche', de: 'orden', tipo: 'basado', peso: (P) => P.lucha.malestar / 7 + Math.max(0, P.vida.gini - 0.38) * 90, cuando: (P) => luego(P) && P.lucha.malestar > 46 && (P.vida.gini > 0.37 || P.vida.ahogo > 22), titulo: 'Arde la calle',
    con: (P) => ({ texto: `Empezó como una marcha y acabó con contenedores ardiendo y lunas rotas. Los sueldos de la mitad de la ciudad no llegan a ${Math.round(P.vida.real * 235).toLocaleString('es')} euros de hoy, y en los barrios nuevos se ven coches de lujo.`, op: [
      { t: `Sentarse a hablar y poner dinero (${coste(P, 520)})`, e: { dinero: -coste(P, 520), malestar: -20, vecinos: 6, empresa: -4, quema: 1 } },
      { t: 'Mandar a la policía', e: { malestar: P.orden.mando === 0 ? -5 : 5, vecinos: -6, madrid: 4, abusos: 5, quema: P.orden.policia > 1 ? 1 : 3, mod: mod('Disturbios', 2, { ventas: 0.93 }) } },
      { t: 'Toque de queda', e: { malestar: 9, vecinos: -13, comercio: -9, madrid: 6, europa: -8, abusos: 9, mod: mod('Toque de queda', 2, { ventas: 0.82, turismo: -30 }) } },
      ...(P.orden.para ? [{ t: 'Que se encarguen «los otros»', e: { malestar: -8, vecinos: -9, abusos: 18, europa: -6, mod: mod('Disturbios', 1, { ventas: 0.93 }) } }] : [])] }) },
  { id: 'o_muerto', de: 'orden', tipo: 'basado', peso: 3, cuando: (P) => luego(P) && P.orden.abusos > 22 && (P.orden.mando === 2 || P.orden.para > 0), titulo: 'Un muerto en la manifestación',
    con: () => ({ texto: 'Tenía veinte años y trabajaba en un taller. La nota oficial dice que se cayó. Hay testigos que dicen otra cosa.', op: [
      { t: 'Que un juez lo investigue todo', e: { vecinos: 7, madrid: -8, empresa: -2, abusos: -14, malestar: -6, influencia: -10 } }, { t: 'Dar por buena la nota', e: { vecinos: -14, malestar: 16, abusos: 10, europa: -8, mod: mod('Huelga', 3, { fabrica: 0.55, ventas: 0.9 }) } }, { t: 'Ir al entierro y pedir perdón', e: { vecinos: 4, madrid: -5, malestar: -9, abusos: -5 } }] }) },
  { id: 'o_paliza', de: 'orden', tipo: 'basado', peso: 3, cuando: (P) => luego(P) && P.orden.para > 0, titulo: 'Le esperaban en el portal',
    con: () => ({ texto: 'Un enlace sindical está en el hospital. Cinco hombres, una furgoneta sin matrícula y ningún detenido. En la Transición real, a grupos así los llamaron «incontrolados».', op: [
      { t: 'Se acabó: detenerlos', e: { orden: ['para', 0], abusos: -16, vecinos: 8, madrid: -4, crimen: 4, influencia: -12 } }, { t: 'Lamentarlo en público, y nada más', e: { vecinos: -8, malestar: 9, abusos: 8, europa: -5 } }] }) },
  { id: 'o_papeles', de: 'hacienda', tipo: 'inventado', peso: 6, cuando: (P) => luego(P) && P.orden.abusos > 30 && (P.leyes.prensa > 0 || P.regimen() === 'democracia'), titulo: 'La libreta',
    con: (P) => ({ texto: `Un periodista tiene la libreta donde se apuntaban los pagos. Fechas, nombres y tu firma, o una muy parecida. ${P.regimen() === 'democracia' ? 'Un juez la quiere sobre su mesa.' : 'En Madrid preguntan quién ha sido tan torpe.'}`, op: [
      { t: 'Reconocerlo, pagar a las víctimas y cortar', e: { orden: ['para', 0], dinero: -coste(P, 700), vecinos: -9, abusos: -45, malestar: -8, europa: 6 } }, { t: 'Echar la culpa a un subordinado', e: { corrupcion: 14, vecinos: -13, abusos: -12, influencia: -18 } }, { t: 'Negarlo todo ante el juez', e: { juicio: 1, abusos: -5, corrupcion: 10 } }] }) },
  { id: 'o_vigilantes', de: 'orden', tipo: 'inventado', peso: 2.4, cuando: (P) => luego(P) && P.orden.crimen > 24 && !P.orden.para && P.pob > 1800, titulo: 'Unos señores se ofrecen',
    con: () => ({ texto: 'Vienen con traje, saben cosas de todo el mundo y ofrecen «limpiar» la ciudad: rateros, agitadores, lo que haga falta. No piden recibo.', op: [
      { t: 'Denunciarlos', e: { vecinos: 5, madrid: -3, influencia: 4 } }, { t: 'Decir que no y callar', e: {} }, { t: 'Aceptar', e: { orden: ['para', 1], abusos: 8, crimen: -5, corrupcion: 8 } }] }) },
];
