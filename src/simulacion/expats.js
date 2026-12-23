// Gente de otros países que viene a vivir aquí con buen sueldo y, muchas veces, con el trabajo puesto en otra parte. Empieza hacia 1998 y crece con internet.
import { faseAeropuerto } from './vias.js';
import { noticia } from './prensa.js';
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
/** Lo que decide el Ayuntamiento. tira: cuántos vienen. alquiler: cuánto lo suben. */
export const TRATO = [
  { nombre: 'Como todos', tira: 1, alquiler: 1, coste: 0, texto: 'Ni ayudas ni pegas.' },
  { nombre: 'Atraerlos', tira: 1.8, alquiler: 1.15, coste: 0.05, texto: 'Ventanilla en inglés y ayudas para instalarse. Más dinero en las tiendas y pisos más caros.', no: (P) => P.influencia < 15 && 'Faltan 15 de política' },
  { nombre: 'Cuidar el barrio', tira: 0.6, alquiler: 0.35, coste: 0.03, texto: 'Límite a los pisos turísticos y alquiler para vecinos de siempre.', no: (P) => P.influencia < 15 && 'Faltan 15 de política' },
];
export const nuevosExpats = () => ({ n: 0, trato: 0, llega: 0 });
export function metaExpats(P) {
  const a = P.anyo() - 1998; if (a < 0 || !P.pob) return 0;
  const gusta = lim((P.calidad - 40) / 28, 0, 1.3) * lim(1.2 - P.orden.crimen / 60, 0.1, 1.1) * [0.15, 0.4, 0.75, 1, 1.25][faseAeropuerto(P)] * lim(1.7 - P.alquiler * 0.55, 0.3, 1.2);
  return P.pob * lim(0.004 + a * 0.0036, 0, 0.12) * gusta * TRATO[P.expats.trato].tira * P.mod('expats', 1);
}
/** Antes de contar puestos: ocupan casa, pero no buscan trabajo aquí. */
export const conSueldoFuera = (P) => Math.min(P.expats?.n ?? 0, (P.cuenta?.gente[2] ?? 0) * 0.6);
export function cerrarExpats(P) {
  const X = P.expats, meta = metaExpats(P), antes = X.n; X.n = Math.max(0, Math.min(X.n + lim((meta - X.n) * 0.05, -X.n, P.pob * 0.003), (P.cuenta.gente[2] ?? 0) * 0.6 + 20)); X.llega = X.n - antes;
  const parte = X.n / Math.max(1, P.pob); X.alquiler = parte * 1.5 * TRATO[X.trato].alquiler;
  if (antes < 60 && X.n >= 60) noticia(P, 'Buenos días en siete idiomas', 'En el horno piden el pan por señas y se lo dan. Trabajan para empresas de fuera, pagan bien el piso y desayunan a las once.', 'gente', 6, 'expats');
  if (parte > 0.05 && P.alquiler > 1.35) noticia(P, 'Se alquila cama con encanto', 'Un piso de la calle de atrás cuesta ya lo mismo que toda la escalera hace diez años. Los de siempre hacen cuentas; los nuevos, fotos.', 'gente', 6, 'expatcaro', 40);
}
export function tratoExpats(P, i) { const T = TRATO[i]; if (!T || P.expats.trato === i) return 'Ya es así'; const mal = T.no?.(P); if (mal) return mal; if (i) P.influencia -= 15; P.expats.trato = i; return ''; }
