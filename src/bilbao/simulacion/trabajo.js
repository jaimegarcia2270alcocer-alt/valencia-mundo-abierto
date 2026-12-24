// Vivir de un jornal: lo que cuesta la semana, y las sociedades de obreros, que se afilian, piden, pactan y paran. Las sociedades y su gente son inventadas.
import { aviso, azar, casas, hecho, linea, lim } from './partida.js';
import { anyo, caro, digno, efecto, escala, redondo } from './economia.js';
/** Reparto del gasto de una familia obrera. Son cuentas del juego: siguen el precio de vivir, no son datos de archivo. */
export const CESTA = [['Pan', 0.3], ['Alubias, tocino y bacalao', 0.27], ['Alquiler', 0.17], ['Vino', 0.07], ['Carbón y luz', 0.08], ['Ropa y jabón', 0.11]];
export const nivelVida = (P) => (P.tasas.jornal / digno(P)) * 100;
export const comoVive = (v) => (v > 118 ? 'Se cena, y hay postre los domingos' : v > 100 ? 'Se llega a fin de mes, andando' : v > 86 ? 'Se llega al día 25' : v > 72 ? 'Se fía en la tienda, si el tendero es de fiar' : 'No llega ni al pan');
export const cesta = (P) => CESTA.map(([n, p]) => [n, p * digno(P) * (n === 'Alquiler' ? 1 + (P.gente.obrera > 0 ? 0.1 : 0) : 1)]);
export const SOCIEDADES = {
  mina: { n: 'Sociedad de Mineros La Barrena', icono: 'pico', sector: 'mina', quien: 'Saturnino Cabezas', busto: 'saturnino', que: 'barrenador. Habla bajo, porque oye mal', si: (P) => Object.values(P.minas).some((q) => q.n) && anyo(P) > 1885 },
  metal: { n: 'Unión de Fundidores y Caldereros', icono: 'horno', sector: 'hierro', quien: 'Remigio Lozano', busto: 'remigio', que: 'fundidor. Enciende la pipa con acero', si: (P) => Object.values(P.hornos).some((q) => q.n) && anyo(P) > 1887 },
  muelle: { n: 'Cargueras y Cargadores de la Ría', icono: 'gabarra', sector: 'puerto', quien: 'Petra Villanueva', busto: 'petra', que: 'carguera. Lleva ochenta kilos y la contraria', si: (P) => P.export > 60000 && anyo(P) > 1889 },
  vagon: { n: 'Hermandad del Riel', icono: 'tren', sector: 'comercio', quien: 'Fermín Barrientos', busto: 'fermin', que: 'maquinista. Llega puntual a las huelgas', si: (P) => linea(P, 'tranvia') > 0 && anyo(P) > 1898 },
};
export const vivas = (P) => Object.keys(P.soc ?? {});
export const animoS = (h) => (h > 64 ? 'Con ganas de hablar' : h > 42 ? 'Escuchan' : h > 24 ? 'Reunidos a puerta cerrada' : 'A punto de parar');
export function motivosS(P, k) {
  const S = P.soc[k], barr = casas(P, 'barracon').filter(([, c]) => !c.m).length;
  return [['Jornal frente a la compra', (nivelVida(P) - 97) * 0.9], ['Barracones', k === 'mina' ? -Math.min(16, barr * 2) : 0], ['Salud de la villa', (P.salud - 50) * 0.22], ['Pacto firmado', S.pacto > P.dia ? 20 : 0], ['Casa del Pueblo', S.casa ? 7 : 0], ['Caja de socorro', S.caja ? 9 : 0], ['Lo que se dijo que no', -(S.no ?? 0) * 5], ['Tensión en la calle', -(P.tension - 32) * 0.3], ['Oficio del concejal', -efecto(P, 'tension') * 0.4]].map(([t, v]) => [t, Math.round(v)]).filter(([, v]) => v);
}
const meta = (P, k) => lim(46 + motivosS(P, k).reduce((t, [, v]) => t + v, 0));
export const costeS = (P, que) => redondo({ pacto: 1500, casa: 3600, caja: 900 }[que] * escala(P) * (que === 'caja' ? 1 : 0.9));
export const costeCajas = (P) => vivas(P).reduce((t, k) => t + (P.soc[k].caja ? 26 * caro(P) * escala(P) ** 0.8 : 0), 0);
export function impideS(P, k, que) { const S = P.soc?.[k]; if (!S) return 'Todavía no se han juntado.'; if (que === 'pacto' && S.pacto > P.dia) return `Hay pacto. Dura ${Math.ceil((S.pacto - P.dia) / 30)} meses más.`; if (que === 'pacto' && S.humor < 14) return 'Ahora no se sientan. Suba el jornal y pruebe en unos meses.'; if (S[que] && que !== 'pacto') return 'Ya lo tienen.'; return costeS(P, que) > P.din ? 'No llega el dinero.' : ''; }
export function tratar(P, k, que) {
  const no = impideS(P, k, que); if (no) return no; const S = P.soc[k], n = SOCIEDADES[k].n; P.din -= costeS(P, que); if (que === 'pacto') { S.pacto = P.dia + 900; S.humor = lim(S.humor + 14); S.no = 0; P.inv.clima = lim(P.inv.clima + 2); hecho(P, `Pacto de treinta meses con ${n}`, 2, null, 'inventado', 'Jornal revisado, médico y un domingo de verdad. A cambio, nadie para.'); }
  else { S[que] = P.dia; S.humor = lim(S.humor + 8); if (que === 'casa') { S.afil = lim(S.afil + 8); P.animo = lim(P.animo + 2); P.inv.clima = lim(P.inv.clima - 3); hecho(P, `La villa cede una casa a ${n}: biblioteca, estufa y discusiones`, 2); } else hecho(P, `Caja de socorro para ${n}: quien se rompe una pierna, cobra`, 2); } return '';
}
/** La carta con el aviso de huelga. */
export const PARO = { id: 'paro', tipo: 'inventado', si: () => false, peso: 6, de: (P) => SOCIEDADES[P.decision.k].quien, titulo: (P) => `${SOCIEDADES[P.decision.k].n}: aviso de paro`, porque: (P) => { const m = motivosS(P, P.decision.k).filter(([, v]) => v < 0).sort((a, b) => a[1] - b[1])[0]; return m ? `Lo que más pesa: ${m[0].toLowerCase()} (${m[1]}). Están en «Trabajo».` : 'Se ve venir en «Trabajo».'; },
  texto: (P) => { const S = P.soc[P.decision.k]; return `El jornal da para el ${Math.round(nivelVida(P))} % de lo que cuesta vivir. Están apuntados ${Math.round(S.afil)} de cada cien. Paran el lunes, si no pasa nada antes. Han traído la carta en mano y no se han sentado.`; },
  op: (P) => { const k = P.decision.k, S = P.soc[k], d = SOCIEDADES[k], v = Math.min(0.7, S.afil / 130), pone = (h, x = 0) => (Q) => { const q = Q.soc[k]; q.humor = lim(q.humor + h); q.no = lim((q.no ?? 0) + x, 0, 6); if (h > 20) q.pacto = Q.dia + 720; }; return [
    { t: 'Subir el jornal y firmar', cuesta: 1400, no: P.tasas.jornal >= 9 ? 'El jornal ya no puede subir más.' : '', ef: { jornal: 0.25, clima: -3, tension: -6, hace: pone(28) }, d: 'Se han sentado. La silla ha crujido y nadie ha dicho nada.' }, { t: 'Médico y seguro, pero el mismo jornal', cuesta: 2600, ef: { tension: -3, salud: 2, hace: (Q) => { pone(16)(Q); Q.soc[k].caja ??= Q.dia; } }, d: 'Lo han votado a mano alzada. La ha levantado hasta el que venía a oponerse.' },
    { t: 'Que paren', n: 'Se arreglará por cansancio.', ef: { tension: 7, dura: [[d.sector, -v, 2]], hace: pone(9, 1) }, d: 'Dos meses de silencio en la ría. Se oyen las gaviotas, que tampoco cobran.' }, { t: 'Traer gente de fuera', n: 'Funciona una vez y se recuerda veinte años.', ef: { tension: 16, animo: -8, clima: 3, dura: [[d.sector, -v * 0.35, 2]], hace: pone(-6, 3) }, d: 'Han venido en un tren sin parar en la estación. En las tabernas no les sirven.' }]; } };
export function mesTrabajo(P) {
  for (const [k, d] of Object.entries(SOCIEDADES)) if (!P.soc?.[k] && d.si(P) && P.gente.obrera > 200) { (P.soc ??= {})[k] = { afil: 8, humor: 45, desde: P.dia, no: 0 }; aviso(P, `Se funda ${d.n}. Están en «Trabajo».`, 'otro'); hecho(P, `Se funda ${d.n}: once personas y una caja de puros con las cuotas`, 2, null, 'basado', 'Las sociedades obreras de la zona nacieron en estos años. Esta es inventada.'); }
  for (const k of vivas(P)) { const S = P.soc[k]; S.humor += (meta(P, k) - S.humor) * 0.1; S.afil = lim(S.afil + (P.tension - 30) * 0.02 + (S.casa ? 0.12 : 0) + (nivelVida(P) < 95 ? 0.25 : -0.06), 4, 88); if (S.no && azar(P) < 0.02) S.no--; }
  if (P.decision || P.dia - P.ultimo < 50 || efecto(P, 'huelga') || P.dia - (P.m.paro ?? -900) < 420) return; const k = vivas(P).filter((q) => P.soc[q].humor < 24 && P.soc[q].afil > 14 && !(P.soc[q].pacto > P.dia)).sort((a, b) => P.soc[a].humor - P.soc[b].humor)[0]; if (k && azar(P) < 0.3) { P.m.paro = P.dia; P.decision = { id: 'paro', k }; }
}
