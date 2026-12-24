// La gente se organiza y escribe al alcalde: qué pide, qué se le promete y qué pasa si no se cumple. Todo lo firman grupos inventados.
// En el Oeste acaba en pancarta. En el Este el sindicato es del Estado, así que las quejas llegan sin firma y las huelgas se llaman de otra manera.
import { cuando } from './tiempo.js';
import { abierto, aviso, casas, noticia, ponDecision } from './partida.js';
import { decidir } from './rival.js';

const c = cuando, lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), hechas = (...k) => (l) => k.reduce((n, q) => n + (l.hechas[q] ?? 0), 0);
const cuantas = (l, n) => Math.max(1, Math.round(n * Math.max(1, l.pob / 9000) ** 0.3)); // en una ciudad mayor se pide más
const obra = (n, ...k) => ({ mide: hechas(...k), n: (l) => cuantas(l, n), ir: `pieza:${k[0]}`, pieza: k[0] });
/** mide y n: cuánto hay que añadir a lo que había al prometer. falta: por qué se pide. no: si se rompe la promesa. */
export const PETICIONES = [
  { id: 'agua', q: 'Las de la cola de la fuente', a: 6, b: 90, plazo: 6, falta: (P, l) => l.s.agua < 0.94, ...obra(1, 'bomba', 'deposito'), pide: 'Otra bomba de agua o una torre.', t: 'Un cubo por persona y hora', x: 'La cola de la fuente dobla la esquina. Llevamos el pan, las sillas y a los niños. Una vecina ha dado a luz la conversación más larga del distrito. Queremos otra bomba.' },
  { id: 'techo', q: 'El comité de los barracones', a: 9, b: 200, plazo: 10, falta: (P, l) => P.A[l.k].buena < l.pob * 0.62, mide: (l) => casas(l), n: (l) => cuantas(l, 4), ir: 'pieza:casita', pide: 'Casas de verdad, con puerta que cierre.', t: 'Doce literas y un matrimonio', x: 'En la sala seis dormimos doce. Dos se han prometido y piden intimidad. Se les ha concedido una manta. Queremos casas de ladrillo, aunque sean feas.' },
  { id: 'aula', q: 'Las madres del segundo turno', a: 30, b: 420, plazo: 12, falta: (P, l) => l.s.ser < 0.75, ...obra(1, 'escuela'), pide: 'Escuelas nuevas.', t: 'Cincuenta y cuatro en una clase', x: 'La maestra da clase a cincuenta y cuatro por la mañana y a otros tantos por la tarde. A los de la tarde les llama por el nombre de los de la mañana. Ellos contestan.' },
  { id: 'medico', q: 'La sala de espera del barrio', a: 60, b: 480, plazo: 14, falta: (P, l) => l.s.ser < 0.8, ...obra(1, 'hospital'), pide: 'Un hospital que quede cerca.', t: 'Llevamos aquí desde el martes', x: 'El médico atiende a dos distritos y se sienta una vez al día. Hay quien ha entrado con catarro y ha salido con nietos. Pedimos camas, y alguien que las mire.' },
  { id: 'verde', q: 'Los jubilados del banco roto', a: 84, b: 520, plazo: 9, falta: (P, l) => l.ani < 74, ...obra(2, 'parque'), pide: 'Plazas con árboles y bancos.', t: 'Un banco para seis', x: 'Somos seis y el banco tiene cuatro tablas, de las que hay tres. Nos sentamos por turnos, según la edad. Hans ya no se levanta por si acaso. Queremos una plaza con tilos.' },
  // Oeste
  { id: 'jornada', lado: 0, q: 'Los albañiles del sindicato', a: 40, plazo: 5, falta: (P, l) => l.turno === 2, mide: (l) => (l.turno < 2 ? 1 : 0), n: () => 1, abs: 1, ir: 'panel:ciudad', pide: 'Que se acabe la jornada larga de las cuadrillas.', t: 'El hormigón fragua. Nosotros también', x: 'Diez horas de andamio, y al llegar a casa la escalera sin ascensor cuenta como otra hora. Pedimos la jornada normal. El capataz también, pero no quiere que conste.', huelga: 1 },
  { id: 'tasa', lado: 0, q: 'La cámara de tenderos', a: 44, plazo: 5, falta: (P, l) => l.tasa > 23, mide: (l) => -l.tasa, n: () => 3, ir: 'panel:economia', pide: 'Bajar tres puntos los impuestos.', t: 'Vendemos zapatos y pagamos botas', x: 'De cada tres clientes, uno es de Hacienda, y es el que menos compra. Pedimos tres puntos menos. Con dos nos quejaríamos igual, pero más bajo.' },
  { id: 'social', lado: 0, q: 'La liga de inquilinos', a: 62, plazo: 16, falta: (P, l) => P.A[0].casa < l.pob * 1.05, ...obra(2, 'social'), pide: 'Vivienda social, con el alquiler sujeto.', t: 'El casero sube y el agua no', x: 'El casero ha subido el alquiler por las vistas. Las vistas son otro casero. Pedimos pisos municipales, con ventanas a cualquier parte.' },
  { id: 'tiendas', lado: 0, q: 'Las vecinas de la última parada', a: 74, plazo: 12, falta: (P, l) => P.A[0].tie < l.pob * 0.9, mide: hechas('comercio'), n: (l) => cuantas(l, 3), ir: 'pieza:comercio', pide: 'Tiendas en los barrios nuevos.', t: 'La barra de pan más cercana está a veinte minutos', x: 'Nos dieron piso, baño y calefacción. Para el pan hay que coger el autobús, que sale lleno de gente que va a por el pan. Queremos tiendas abajo.' },
  { id: 'cuarenta', lado: 0, q: 'Los metalúrgicos de Siemensstadt', a: c(1956, 5), b: c(1962), plazo: 8, tipo: 'basado', falta: (P, l) => l.turno > 0, mide: (l) => (l.turno === 0 ? 1 : 0), n: () => 1, abs: 1, ir: 'panel:ciudad', pide: 'Poner la jornada corta en las obras de la ciudad.', t: 'Los sábados, papá es mío', x: 'El lema va en un cartel con un niño. El niño mira muy fijo. Los trabajadores quieren el sábado libre, y las mujeres preguntan quién ha decidido que el sábado de ellas no cuenta.', huelga: 1 },
  { id: 'aulas68', lado: 0, q: 'Una asamblea de estudiantes', a: c(1967, 9), b: c(1970), plazo: 12, tipo: 'basado', falta: () => true, ...obra(2, 'escuela'), pide: 'Más aulas. Y todo lo demás, pero por escrito solo caben las aulas.', t: 'La asamblea ha votado seguir votando', x: 'Piden aulas, otro plan de estudios, otro mundo y un micrófono que funcione. Han tardado once horas en acordar el orden. El rector ha pedido la palabra. Está el número cuarenta y uno.', huelga: 1 },
  { id: 'okupas', lado: 0, q: 'Los de la casa vacía', a: c(1980, 3), b: c(1985), plazo: 14, tipo: 'basado', falta: () => true, ...obra(3, 'social'), pide: 'Pisos asequibles antes que más derribos.', t: 'La casa estaba vacía. Ya no', x: 'Llevan tres semanas dentro. Han arreglado el tejado, la luz y la bajante, que es más de lo que hizo el dueño en veinte años. El dueño pide que los echen antes de que acaben la cocina.' },
  // Este
  { id: 'colas', lado: 1, q: 'Una hoja sin firma', a: 32, plazo: 8, falta: (P, l) => l.cola_ > 0.3 && P.A[1].n.veb > 0, mide: (l) => l.rep[1], n: () => 8, max: 60, ir: 'panel:economia', pide: 'Ocho puntos más de lo que hacen las fábricas para las tiendas.', t: 'Se ruega que haya', x: 'La hoja estaba clavada en la puerta de la tienda. Dice: «Se ruega que haya». No dice qué. En la cola hubo discusión sobre qué faltaba, y salieron cuarenta cosas.' },
  { id: 'normas', lado: 1, q: 'La brigada de la obra grande', a: 40, plazo: 5, falta: (P, l) => l.turno === 2, mide: (l) => (l.turno < 2 ? 1 : 0), n: () => 1, abs: 1, ir: 'panel:ciudad', pide: 'Quitar la jornada larga.', t: 'La brigada pregunta por el reloj', x: 'El reloj de la obra lleva parado desde que se alargó la jornada. La brigada pregunta si es casualidad. El delegado sindical, que es del Partido, pregunta quién ha preguntado.', huelga: 1 },
  { id: 'tienda', lado: 1, q: 'Las del turno de noche', a: 36, b: 400, plazo: 9, falta: (P, l) => P.A[1].tie < l.pob * 0.9, ...obra(1, 'tienda', 'mercado'), pide: 'Otra tienda del Estado.', t: 'Cerrado por reparto', x: 'Salimos a las seis y la tienda abre a las ocho. A las ocho ya no queda. Dormimos en la puerta, que es donde mejor se duerme desde que hay turno de noche. Queremos otra tienda.' },
  { id: 'cuna', lado: 1, q: 'Las torneras de la nave dos', a: 70, plazo: 10, falta: (P, l) => l.s.ser < 0.85, ...obra(1, 'guarderia'), pide: 'Una guardería que abra antes del turno.', t: 'El torno no mece', x: 'La brigada tiene once torneras y siete niños. Los niños conocen ya todas las herramientas y han propuesto dos mejoras. Una la hemos aplicado. Queremos una guardería.' },
  { id: 'lista', lado: 1, q: 'Los números 212 a 260 de la lista', a: 110, plazo: 14, falta: (P, l) => P.A[1].buena < l.pob * 0.95, ...obra(3, 'pisos', 'panel', 'palacio'), pide: 'Pisos nuevos. La lista no avanza.', t: 'La lista de espera se ha mudado', x: 'Éramos el 212 en primavera y seguimos siendo el 212. La lista, en cambio, tiene despacho nuevo, con calefacción. Preguntamos si podemos vivir en la lista.' },
  { id: 'naranjas', lado: 1, q: 'Una clase de primaria', a: 96, plazo: 7, falta: (P, l) => l.cola_ > 0.2, mide: (l) => l.imp ?? -9, n: () => 0.5, ir: 'panel:economia', pide: 'Traer naranjas del extranjero.', t: 'Queremos dibujar una naranja', x: 'La maestra mandó dibujar una naranja. Veintidós la han pintado cuadrada, y tres han preguntado si es una fruta o un partido. Adjuntan los dibujos. Adjuntan también hambre.' },
  { id: 'oidos', lado: 1, q: 'Nadie en particular', a: 80, plazo: 10, falta: (P, l) => (P.A[1].n.comisaria ?? 0) > 1, mide: (l) => -(l.vig ?? 0), n: () => 1, ir: '', pide: 'Una Oficina de Seguridad menos. Se derriba con la bola.', t: 'El vecino de abajo toma notas', x: 'No queremos molestar. El vecino de abajo escribe cuando hablamos, y si callamos escribe más. La carta llegó abierta y vuelta a cerrar, con una falta corregida.' },
  { id: 'baile', lado: 1, q: 'La juventud del bloque', a: 150, plazo: 10, falta: (P, l) => l.ani < 72, ...obra(1, 'cultura'), pide: 'Una casa de cultura con pista.', t: 'Sesenta por ciento de canciones de aquí', x: 'La norma dice cuántas canciones pueden ser de fuera. El pinchadiscos cumple: las de aquí las pone mientras se busca el abrigo. Quieren un local con suelo.' },
  { id: 'paz', lado: 1, q: 'Un grupo de la parroquia', a: c(1982), b: c(1989), plazo: 12, tipo: 'basado', falta: () => true, ...obra(2, 'parque'), pide: 'Limpiar el barrio y plantar árboles, a la vista de todos.', t: 'Reunión sobre el aire. Hay velas', x: 'Dicen que se reúnen a hablar del aire. El aire, en efecto, se puede tocar. Son ochenta, y de ellos unos veinte apuntan lo que dicen los otros. Piden árboles.' },
];
const DE = Object.fromEntries(PETICIONES.map((p) => [p.id, p]));
export const nuevaLucha = () => ({ sig: 0, prom: [], vio: {}, hist: [], fama: 50 });
const L = (l) => (l.lucha ??= nuevaLucha());

const O = (t, n, e, d) => ({ t, n, e, d });
const opciones = (l, p) => [
  O('Prometerlo', `Hay ${p.plazo} meses. Si se cumple, se nota. Si no, también.`, { ani: 2, prom: p.id }, 'Se apunta la promesa. Se la leen en voz alta, por si acaso.'),
  l.k ? O('Mandar cajas de fruta y un orador', 'Calma un poco. No arregla nada.', { com: -120, ani: 1, prom: `-${p.id}` }, 'La fruta desaparece en cuatro minutos. El orador sigue allí.') : O('Pagar una merienda y escucharles', 'Calma un poco. No arregla nada.', { din: -5, ani: 1, prom: `-${p.id}` }, 'Comen, hablan y se van. Han dejado la carta debajo del plato.'),
  O('Decir que no', p.huelga ? 'Gratis hoy. Puede acabar en huelga.' : 'Gratis. Se recordará.', { ani: -4, prom: `!${p.id}` }, l.k ? 'Se archiva. El archivo tiene ya dos plantas.' : 'Contestan que ya lo sabían, y que la pancarta estaba hecha.'),
];
/** La carta tal y como llega a la mesa. */
export const cartaVecinal = (l, p) => ({ id: `lu-${p.id}`, de: p.q, tipo: p.tipo ?? 'inventado', titulo: p.t, texto: `${p.x}\n${p.pide}`, clase: 'vecinal', op: opciones(l, p) });
const apunta = (P, l, id, r) => { const l2 = L(l); l2.hist.unshift({ id, r, mes: P.mes }); l2.hist.length = Math.min(l2.hist.length, 14); };
/** Lo llama «aplicar» con lo que se haya contestado: «id» promesa, «-id» largas, «!id» que no. */
export function responder(P, l, v) {
  const s = v[0], id = s === '-' || s === '!' ? v.slice(1) : v, p = DE[id], q = L(l); if (!p) return;
  if (s === '-') { apunta(P, l, id, 'largas'); q.fama = lim(q.fama - 2, 0, 100); return; }
  if (s === '!') { apunta(P, l, id, 'no'); q.fama = lim(q.fama - 7, 0, 100); if (p.huelga || q.fama < 26) huelga(P, l, p); return; }
  q.prom.push({ id, de: p.abs ? 0 : p.mide(l), n: p.n(l), hasta: P.mes + p.plazo, desde: P.mes }); q.fama = lim(q.fama + 1, 0, 100);
}
/** Las cuadrillas paran. En el Este nadie lo llama así. */
function huelga(P, l, p) {
  if ((l.paraHasta ?? 0) > P.mes) return; const m = 2 + Math.round(P.az() * 2); l.paraHasta = P.mes + m; l.bonos.push({ brig: -0.6, conf: -5, ani: -2, hasta: P.mes + m, por: l.k ? 'La pausa' : 'La huelga' });
  const t = l.k ? `Las cuadrillas han hecho una pausa. Dura ya ${m} días y nadie la ha convocado, porque no se puede. El parte habla de «reflexión colectiva sobre la pala».` : `Huelga en las obras. ${p.q} se sientan en los ladrillos, y los ladrillos, por primera vez en el año, no falta ninguno.`;
  noticia(P, l.k, t, 'inventado', 2, { titulo: l.k ? 'Una pausa larga' : 'Huelga en las obras' }); if (l.k === P.lado) aviso(P, 'mal', l.k ? 'Las cuadrillas han hecho una pausa. Levantarán menos durante unos meses.' : 'Huelga en las obras. Se levantará menos durante unos meses.');
}
export const parte = (l, m) => { const p = DE[m.id]; return lim((p.mide(l) - m.de) / m.n); };
/** Con qué se cumple. */
export const pieza = (id) => DE[id].pieza;
export const promesas = (l) => (l.lucha?.prom ?? []).map((m) => ({ ...m, p: DE[m.id], va: parte(l, m) }));
export const historial = (l) => (l.lucha?.hist ?? []).map((h) => ({ ...h, p: DE[h.id] })).filter((h) => h.p);
/** Cada cierto tiempo alguien escribe; y cada promesa se cumple, o vence. */
export function vivirLucha(P, l) {
  if (P.unida) return; const q = L(l), mio = l.k === P.lado;
  for (const m of [...q.prom]) {
    const p = DE[m.id], va = parte(l, m); if (va < 1 && P.mes < m.hasta) continue; q.prom.splice(q.prom.indexOf(m), 1);
    if (va >= 1) { q.fama = lim(q.fama + 10, 0, 100); l.bonos.push({ ani: 5, hasta: P.mes + 10, por: 'Promesa cumplida' }); l.ani = lim(l.ani + 3, 0, 100); apunta(P, l, m.id, 'cumplida'); const t = l.k ? `${p.q}: lo prometido está hecho. Han escrito otra carta, esta vez para comprobar la dirección.` : `${p.q}: lo prometido está hecho. Han guardado la pancarta, doblada, por el lado bueno.`; noticia(P, l.k, t, 'inventado', 2, { titulo: 'Una promesa cumplida' }); if (mio) aviso(P, 'bien', t); } else {
      q.fama = lim(q.fama - 14, 0, 100); l.ani = lim(l.ani - 5 - 3 * (1 - va), 0, 100); l.bonos.push({ ani: -5, hasta: P.mes + 12, por: 'Promesa rota' }); apunta(P, l, m.id, 'rota'); noticia(P, l.k, `${p.q} siguen esperando lo que se les prometió: ${p.pide.toLowerCase()}`, 'inventado', 2, { titulo: 'Se acabó el plazo' }); if (mio) aviso(P, 'mal', `Plazo vencido. ${p.q} han leído la promesa en voz alta, delante de la prensa.`); if (p.huelga || q.fama < 34) huelga(P, l, p);
    }
  }
  if (P.mes < Math.max(7, q.sig) || q.prom.length > 1 || (mio && (P.decision || P.cola.length))) return;
  const p = PETICIONES.filter((s) => (s.lado === undefined || s.lado === l.k) && P.mes >= s.a && P.mes < (s.b ?? 9999) && P.mes > (q.vio[s.id] ?? -999) + 70 && !q.prom.some((m) => m.id === s.id) && (!s.pieza || abierto(P, s.pieza, l)) && !(s.max && s.mide(l) + s.n(l) > s.max) && s.falta(P, l)).sort((a, b) => (q.vio[a.id] ?? -1) - (q.vio[b.id] ?? -1) || (b.tipo === 'basado') - (a.tipo === 'basado'))[0];
  q.sig = P.mes + (p ? (P.mes < 90 ? 7 : 11) + P.az() * 5 : 2); if (!p) return; q.vio[p.id] = P.mes; const s = cartaVecinal(l, p); if (mio) ponDecision(P, s, l.k); else decidir(P, s, l.k);
}
export const queSeFian = (v) => (v < 26 ? 'Guardan tus promesas en una caja con candado. La caja es tuya; el candado, no.' : v < 45 ? 'Te escuchan con los brazos cruzados.' : v < 66 ? 'Te creen los martes.' : v < 84 ? 'Suelen creerte.' : 'Te creen incluso cuando no has dicho nada.');
