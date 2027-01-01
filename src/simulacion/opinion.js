// Lo que preocupa a la gente. Cada partida tiene sus manías: en una se quejan de los atascos y en otra del alquiler.
import { suerte } from './reparto.js';
import { noticia } from './prensa.js';

const lim = (v) => Math.max(0, Math.min(100, v));
/** nivel(P): de 0 a 100, lo grave que es de verdad. dice: titular al pedirlo. ya: titular al arreglarlo. */
export const TEMAS = {
  trabajo: { nombre: 'El trabajo', arregla: 'Más suelo para talleres y tiendas, o escuelas de oficios.', nivel: (P) => (P.paro - 3) * 6.5, dice: 'Se buscan empleos, aunque sean de cuñado', ya: 'Vuelve a haber prisa por la mañana' },
  vivienda: { nombre: 'La vivienda', arregla: 'Más suelo para casas y pisos baratos.', nivel: (P) => P.demanda.vivienda * 0.55 + Math.max(0, P.vida.alquiler[1] - 20) * 2.4 + ((P.chabolas[0] + P.chabolas[1]) / Math.max(200, P.pob)) * 250, dice: 'Un piso, por favor. Con techo, si puede ser', ya: 'Una pareja encuentra piso y no hay que vender nada' },
  precios: { nombre: 'Llegar a fin de mes', arregla: 'Bajar impuestos, tope al alquiler, salario mínimo o comida de la huerta.', nivel: (P) => (P.vida.ahogo - 8) * 2.4, dice: 'El mes tiene treinta días y el sueldo, veinte', ya: 'El sueldo llega vivo al día treinta' },
  atascos: { nombre: 'Los atascos', arregla: 'Autobuses, carril bici, puentes o repartir los barrios.', nivel: (P) => (P.trafico.atasco - 0.06) * 230, dice: 'La cola del semáforo ya tiene bar', ya: 'Un coche llega a su destino sin parar' },
  seguridad: { nombre: 'La seguridad', arregla: 'Barrios con servicios, comisarías y menos paro.', nivel: (P) => P.orden.crimen * 1.7, dice: 'Se duerme con un ojo y el cerrojo', ya: 'Aparece una cartera con el dinero dentro' },
  barrio: { nombre: 'El estado del barrio', arregla: 'Parques, ambulatorios, escuelas y menos humo cerca de las casas.', nivel: (P) => (60 - P.calidad) * 2.4, dice: 'Queremos un árbol. Uno', ya: 'Dos vecinas discuten en un banco nuevo' },
  sobres: { nombre: 'La corrupción', arregla: 'Devolver lo cobrado y no aceptar más sobres.', nivel: (P) => P.corrupcion * 1.6, dice: '¿Quién paga la piscina del concejal?', ya: 'El concejal vende la piscina' },
  libertad: { nombre: 'Las libertades', arregla: 'Aflojar en prensa, calle y sindicatos, en Política.', nivel: (P) => (P.regimen() === 'democracia' ? 20 : 74) - 18 * (P.leyes.prensa + P.leyes.calle + P.leyes.sindicatos) + (P.anyo() - 1964) * 1.5 * (P.anyo() < 1979), dice: 'Hay cosas que se dicen bajito', ya: 'Se discute a gritos en el bar, y nadie mira a la puerta' },
  cortes: { nombre: 'El agua y la luz', arregla: 'Más pozos, depósitos y centrales.', nivel: (P) => Math.max(...['agua', 'luz'].map((k) => { const s = P.suministro[k]; return s?.pide ? (s.pide / Math.max(1, s.da) - 0.85) * 260 : 0; })), dice: 'Vela, cubo y paciencia', ya: 'Sale agua del grifo a la primera' },
};
export const nuevaOpinion = () => ({ v: {}, pide: null, hechos: 0 });
/** En esta partida, cuánto le importa a la gente cada cosa: de 0,65 a 1,45. */
export const mania = (P, k) => (P.cuna ? 0.65 + suerte(P, `mania-${k}`) * 0.8 : 1);
/** Las preocupaciones, de más a menos. */
export const encuesta = (P) => Object.keys(TEMAS).map((k) => [k, P.opinion.v[k] ?? 0]).sort((a, b) => b[1] - a[1]);

/** Cada mes la opinión se acerca despacio a lo que pasa. Si algo preocupa mucho, la ciudad lo pide; si lo arreglas, lo agradece. */
export function cerrarOpinion(P) {
  if (P.pob < 150) return; const O = P.opinion;
  for (const k in TEMAS) { const real = lim(TEMAS[k].nivel(P) * mania(P, k)); O.v[k] = lim((O.v[k] ?? real * 0.5) + (real - (O.v[k] ?? 0)) * 0.12); }
  if (O.pide) {
    const T = TEMAS[O.pide.que], v = O.v[O.pide.que];
    if (v < O.pide.meta) { O.hechos++; P.efecto({ vecinos: 6, influencia: 8 }); P.puntos.sociedad += 6; noticia(P, T.ya, `La gente pedía arreglar esto desde ${O.pide.anyo}, y ya casi nadie se queja. Han empezado a quejarse de otra cosa.`, 'gente', 6); O.pide = null; O.calma = P.luna() + 8; }
    else if (P.luna() - O.pide.luna > 60) { P.efecto({ vecinos: -4 }); noticia(P, 'Cinco años pidiendo lo mismo', `${T.nombre}: la ciudad se cansa de pedirlo y se guarda el recibo para las elecciones.`, 'politica', 5); O.pide = null; O.calma = P.luna() + 14; }
  } else if (P.luna() > 14 && P.luna() >= (O.calma ?? 0)) {
    const [k, v] = encuesta(P)[0]; if (v > 42 && k !== O.ultimo) { O.pide = { que: k, desde: Math.round(v), meta: Math.round(v * 0.62), luna: P.luna(), anyo: P.anyo() }; O.ultimo = k; noticia(P, TEMAS[k].dice, `${TEMAS[k].nombre} es lo que más preocupa ahora en la ciudad. ${TEMAS[k].arregla}`, 'gente', 5); }
    else if (v <= 42) O.ultimo = null;
  }
}
/** Lo que le resta a la opinión de los vecinos tener varias cosas gordas sin arreglar. */
export const enfado = (P) => Math.min(4, Math.max(0, encuesta(P).slice(0, 3).reduce((a, [, v]) => a + v, 0) / 3 - 45) * 0.09);
