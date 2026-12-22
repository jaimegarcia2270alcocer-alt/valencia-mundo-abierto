// Barrios por nivel de vida: qué pide quien puede elegir dónde vive, y cómo un barrio se encarece o se viene abajo solo.
import { ZONA } from './red.js';
import { comenta } from './familias.js';

/** Lo que exige una vivienda de lujo antes de que alguien la construya. Cada punto: [qué pide, si se cumple, cómo arreglarlo]. */
export function exige(p) {
  return [
    ['Un jardín cerca', !!p.verde, 'pon un jardín de barrio a menos de 230 m'],
    ['Buenos servicios', p.da >= 16, 'faltan escuela, ambulatorio o mercado alrededor'],
    ['Silencio y aire limpio', p.ruido < 9, 'hay demasiado tráfico o humo: aleja la industria o calma la calle'],
    ['Sin bloques baratos al lado', (p.pobres ?? 0) < 0.15, 'hay demasiada vivienda barata en la misma manzana'],
  ];
}
export const pegaLujo = (p) => exige(p).filter(([, si]) => !si);

const calle = (P, p) => P.red.tramos.get(p.t)?.nombre ?? 'el barrio', de = (P, l) => l[Math.floor(P.azar() * l.length)];

/** Una vez al mes. Donde todo alrededor es caro, las casas normales se reforman y suben de precio; donde no se puede vivir, las caras se malvenden. */
export function cerrarBarrios(P) {
  if (P.pob < 5000) return;
  const suben = [], bajan = [];
  for (const p of P.red.parcelas.values()) {
    if (p.z !== ZONA.VIVIENDA || !p.n || p.obra || p.dano) continue;
    if (p.e < 2 && p.fama > 0.55 && p.q > 52 && !p.dn?.alquiler && P.leyes.alquiler < 2) suben.push(p);
    if (p.e >= 2 && p.q < 34) bajan.push(p);
  }
  if (suben.length && P.azar() < 0.22) {
    const p = de(P, suben), echados = p.g[0] + p.g[1] * 0.5, g0 = p.g[0], g1 = p.g[1]; p.e++; p.g = [p.g[0] * 0.2, p.g[1] * 0.6, p.g[2]]; p.o = p.g[0] + p.g[1] + p.g[2]; P.cambiadas.add(p.id);
    P.chabolas[0] += (g0 - p.g[0]) * 0.15; P.chabolas[1] += (g1 - p.g[1]) * 0.05; if (echados > 12) P.lucha.malestar = Math.min(100, P.lucha.malestar + 0.6);
    if (P.luna() - (P.pulso.comentado.sube ?? -99) > 10) { P.pulso.comentado.sube = P.luna(); comenta(P, `En ${calle(P, p)} han reformado una finca entera. Quedan las vistas y dos de los vecinos de antes.`, p); }
  }
  if (bajan.length && P.azar() < 0.2) {
    const p = de(P, bajan); p.e = 1; P.cambiadas.add(p.id);
    if (P.luna() - (P.pulso.comentado.baja ?? -99) > 10) { P.pulso.comentado.baja = P.luna(); comenta(P, `En ${calle(P, p)} se vende piso señorial a precio de garaje. ${p.ruido > 13 ? 'Las ventanas van incluidas; abrirlas, no.' : 'El portero ya se ha ido.'}`, p); }
  }
}

/** Reparto de la vivienda por nivel, para los paneles. */
export function repartoBarrios(P) {
  const r = [0, 0, 0, 0]; for (const p of P.red.parcelas.values()) if (p.z === ZONA.VIVIENDA && p.n) r[p.e ?? 1] += p.o; const t = r.reduce((a, b) => a + b, 0) || 1; return r.map((v) => v / t);
}
