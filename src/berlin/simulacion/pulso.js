// Lo que pasa solo: el equipo de cada lado, el barrio que se pone de moda y lo que se comenta en la calle. Todo inventado.
import { fecha } from './tiempo.js';
import { aviso, noticia } from './partida.js';

const lim = (v, a, b) => Math.max(a, Math.min(b, v));
export const DIVISION = ['Primera', 'Segunda', 'Tercera', 'la liga de barrio'];
/** Dos clubes inventados. El del Este es de una fábrica, como manda el organigrama. */
export const CLUB = [{ n: 'Viktoria Spree', bar: 'el bar' }, { n: 'Turbina Bombilla', bar: 'la cantina' }];
const HAY = {
  mercado: ['En el mercado hay café. Nadie pregunta de dónde. Todos preguntan cuánto.', 'En el mercado hay medias. Dos señoras se conocen desde entonces.'],
  parque: ['En el banco nuevo se sientan cuatro jubilados. El quinto espera a que alguno pierda interés en vivir sentado.', 'Los tilos de la plaza huelen. Se ha pedido informe.'],
  cine: ['Lleno en el cine. La película es mala y la calefacción, estupenda.', 'Lleno en el cine. El noticiario dura más que la película y termina peor.'],
  escuela: ['Un alumno pregunta en clase dónde acaba la ciudad. El maestro mira la hora.', 'Un alumno pregunta en clase dónde acaba la ciudad. El maestro mira la puerta.'],
  comercio: ['Rebajas. Un señor ha entrado a por un botón y ha salido con un sofá y sin botón.', ''],
  tienda: ['', 'Ha llegado algo a la tienda del Estado. Hay noventa personas en la cola y tres teorías.'],
  cocheras: ['El tranvía llega puntual. Los pasajeros se preocupan.', 'El tranvía llega puntual. Se investiga.'],
  hospital: ['Nace el niño mil del hospital. Le regalan un jabón y mucha responsabilidad.', 'Nace el niño mil del hospital. Le entregan un diploma y un número de lista de espera.'],
  radio: ['La emisora recibe cartas del otro lado, firmadas «una amiga». Son de un señor de Pankow.', ''],
  cultura: ['', 'Torneo de ajedrez en la casa de cultura. La final queda en tablas por orden del jurado.'],
  veb: ['', 'La fábrica gana la bandera a la mejor brigada. La bandera la hizo la fábrica.'],
};
const sitio = (P, l, k) => { const L = [...P.red.parcelas.values()].filter((p) => p.k === k && p.l === l.k && !p.obra && p.d < 2); return L[Math.floor(P.az() * L.length)]; };
function temporada(P, l) {
  const C = (l.club ??= { div: 3, puesto: 11, ligas: 0 }), q = CLUB[l.k], nivel = Math.log10(Math.max(300, l.pob)) * 14 + l.nivel * 0.12 - 48 + (P.az() - 0.5) * 17, pide = [28, 20, 11, 2][C.div], antes = C.div;
  C.puesto = lim(Math.round(10 - (nivel - pide) * 0.9), 1, 18); let t;
  if (C.puesto === 1 && !C.div) { C.ligas++; t = l.k ? `El ${q.n} gana la liga. La fábrica trabaja un sábado para celebrarlo.` : `El ${q.n} gana la liga. Hay gente bañándose en el Spree. Hay gente sacándola.`; l.bonos.push({ ani: 4, hasta: P.mes + 8, por: q.n }); }
  else if (C.puesto <= 2 && C.div) { C.div--; t = `El ${q.n} sube a ${DIVISION[C.div]}. El portero, que es ${l.k ? 'tornero' : 'panadero'}, pide el lunes libre.`; l.bonos.push({ ani: 2, hasta: P.mes + 6, por: q.n }); }
  else if (C.puesto >= 16 && C.div < 3) { C.div++; t = `El ${q.n} baja a ${DIVISION[C.div]}. ${l.k ? 'El comité felicita al equipo por haber llegado tan abajo dentro del plan.' : 'El entrenador culpa al césped. El césped no ha hecho declaraciones.'}`; l.bonos.push({ ani: -2, hasta: P.mes + 6, por: q.n }); }
  else t = `El ${q.n} acaba ${C.puesto}.º en ${DIVISION[C.div]}. En ${q.bar} dicen que el año que viene.`;
  noticia(P, l.k, t, 'inventado', antes === C.div && C.puesto > 1 ? 1 : 2, { titulo: C.puesto === 1 && !antes ? `El ${q.n}, campeón` : undefined }); if (l.k === P.lado) aviso(P, 'calle', t);
}
/** Una vez al mes como mucho. Lo del jugador se cuenta y se puede ir a ver. */
export function latir(P) {
  if (P.unida || P.mes < 9) return; const f = fecha(P.mes), l = P.lados[P.lado];
  for (const q of P.lados) if (f.a >= 1947 && f.m >= 6 && (q.club?.a ?? 0) < f.a) { (q.club ??= { div: 3, puesto: 11, ligas: 0 }).a = f.a; temporada(P, q); }
  const R = (P.m.pulso ??= { sig: 10, d: {} }); if (P.mes < R.sig) return; R.sig = P.mes + 3 + P.az() * (P.mes < 120 ? 3 : 7);
  const op = Object.keys(HAY).filter((k) => HAY[k][l.k] && P.A[l.k].n[k] > 0 && P.mes > (R.d[k] ?? -999) + 60); if (!op.length) return; const k = op[Math.floor(P.az() * op.length)], p = sitio(P, l, k); if (!p) return; R.d[k] = P.mes; aviso(P, 'calle', HAY[k][l.k], { x: p.x, y: p.y });
}
