// El oro de Bilbao y la «Suiza del sur»: cámara acorazada, reserva propia, oro ajeno en custodia y el equilibrio de vender a todos sin ser de nadie.
// En la realidad los neutrales, España entre ellos, vieron entrar oro durante la guerra del 14. Que la villa tenga su propia reserva es del juego: «aquí la historia se separa».
import { aviso, azar, cuantas, hecho } from './partida.js';
import { anyo, caro, efecto, escala, redondo } from './economia.js';
import { CIUDADES } from './mundo.js';
const lim = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
/** Pesetas por kilo de oro fino según la ley de 1868: 25 pesetas pesaban 8,0645 gramos de 900 milésimas. */
export const PAR = 3444;
export const CAMARAS = [{ n: 'La caja del secretario', kg: 15 }, { n: 'Cámara con dos llaves', kg: 90, p: 9000 }, { n: 'Cámara acorazada bajo el Arenal', kg: 320, p: 15000 }, { n: 'La gruta: tres puertas y un túnel seco', kg: 1100, p: 26000 }];
export const nuevoOro = () => ({ kg: 0, caja: 0, q: 0, depo: 0, eq: 0, cobro: 0, cupo: 0, a: 0, pres: 0, fama: 0, turbio: 0 });
export const oro = (P) => (P.oro ??= nuevoOro());
export const abierto = (P) => anyo(P) >= 1891 && cuantas(P, 'banco') > 0;
export const guerra = (P) => { const a = anyo(P); return (a >= 1914.6 && a < 1918.87) || (a >= 1939.67 && a < 1945.35); };
/** Lo que se paga de más por el oro. No es dato: sigue la necesidad de cada momento. */
const PRIMA = [[1891, 0], [1893, 0.05], [1895, 0.01], [1898, 0.09], [1900, 0.02], [1907.7, 0.02], [1908, 0.07], [1909, 0.01], [1914.5, 0.02], [1914.8, 0.1], [1916, 0.16], [1918, 0.27], [1919.5, 0.22], [1920.5, 0.3], [1921.5, 0.2], [1923, 0.1], [1924, 0.08], [1928, 0.1], [1930.5, 0.45], [1932, 0.9], [1936, 1], [1939.7, 1.15], [1943, 1.6], [1945.5, 1.3], [1950, 1], [1968, 0.55], [1974, 2.2], [1976, 1.5], [1980, 4.2], [1985, 1.9], [2001, 0.9], [2006, 1.9], [2012, 4], [2016, 3], [2024, 5], [2045, 5]];
const curva = (L, a) => { if (a <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (a <= L[i][0]) { const [x, y] = L[i - 1], [X, Y] = L[i]; return y + ((Y - y) * (a - x)) / (X - x); } return L.at(-1)[1]; };
export const precioOro = (P) => Math.round(PAR * (1 + curva(PRIMA, anyo(P)) + oro(P).pres));
export const cabeOro = (P) => CAMARAS[oro(P).caja].kg;
export const lote = (P) => Math.max(1, Math.min(Math.floor(CAMARAS[oro(P).caja].kg / 3), Math.round((P.pib.t * 0.0035) / PAR)));
export const valorOro = (P) => oro(P).kg * PAR;
/** Cuánto pesa la reserva frente a lo que produce la villa en un año. */
export const respaldo = (P) => (P.oro && P.pib.t ? valorOro(P) / P.pib.t : 0);
/** Lotes que quedan por comprar este año: en guerra casi nadie deja salir oro. */
export const quedanLotes = (P) => { const O = oro(P); return Math.max(0, (guerra(P) ? 2 : 6) - (O.a === Math.floor(anyo(P)) ? O.cupo : 0)); };
export function impideOro(P, que) {
  if (!abierto(P)) return 'Hace falta un banco en la villa. Construya uno o ceda solar a quien lo pida.'; const O = oro(P), l = lote(P), hueco = cabeOro(P) - O.kg - O.depo * 0.5;
  if (que === 'compra') return !quedanLotes(P) ? (guerra(P) ? 'En guerra nadie deja salir más oro este año. Cobre en oro lo que vende.' : 'Este año ya no venden más. Vuelva en enero.') : hueco < l ? 'No cabe en la cámara. Amplíela.' : precioOro(P) * l * 1.03 > P.din ? 'No llega el dinero.' : '';
  if (que === 'vende') return O.kg < l ? 'No queda un lote entero en la cámara.' : '';
  if (que === 'camara') return O.q > 0 ? `En obras. Quedan ${Math.ceil(O.q / 30)} meses.` : O.caja >= 3 ? 'Más honda ya no puede ser: sale agua.' : costeCamara(P) > P.din ? 'No llega el dinero.' : ''; return '';
}
export const costeCamara = (P) => redondo((CAMARAS[oro(P).caja + 1]?.p ?? 0) * caro(P) * escala(P) ** 0.75);
export function comprar(P) { const no = impideOro(P, 'compra'); if (no) return no; const O = oro(P), l = lote(P), a = Math.floor(anyo(P)); if (O.a !== a) { O.a = a; O.cupo = 0; } O.cupo++; P.din -= precioOro(P) * l * 1.03; O.kg += l; O.pres = Math.min(0.2, O.pres + 0.012); if (!P.m.oro) { P.m.oro = P.dia; hecho(P, 'La villa guarda su primer oro', 3, null, 'inventado', 'Aquí la historia se separa: en la realidad el oro lo guardaban los bancos y el Estado, no el ayuntamiento.'); } return ''; }
export function vender(P) { const no = impideOro(P, 'vende'); if (no) return no; const O = oro(P), l = lote(P); P.din += precioOro(P) * l * 0.97; O.kg -= l; O.pres = Math.max(-0.35, O.pres - 0.025); return ''; }
export function ampliar(P) { const no = impideOro(P, 'camara'); if (no) return no; const c = costeCamara(P); P.din -= c; P.gastado = (P.gastado ?? 0) + c; oro(P).q = 240; return ''; }
/** Qué parte de lo que se vende fuera se cobra en oro: 0, un cuarto o la mitad. Solo mientras hay guerra. */
export const cobrar = (P, v) => { oro(P).cobro = [0, 0.25, 0.5].includes(+v) ? +v : 0; };
export const TITULOS = [[82, 'La Suiza del sur'], [58, 'Caja fuerte de medio mundo'], [34, 'Sitio discreto'], [12, 'Sitio con cerradura'], [0, 'Una villa con un cajón']];
export const titulo = (P) => TITULOS.find(([v]) => (P.oro?.fama ?? 0) >= v)[1];
export const bando = (P) => { const e = P.oro?.eq ?? 0; return e > 55 ? 'Demasiado cerca de Londres' : e < -55 ? 'Demasiado cerca de Berlín' : Math.abs(e) > 28 ? 'Un pie más fuera que dentro' : 'En medio, y sin pestañear'; };
/** Lo que paga el oro de otros por dormir aquí. */
export const custodia = (P) => (P.oro ? P.oro.depo * PAR * 0.0016 : 0);

export function mesOro(P) {
  const O = P.oro; if (!O) return; O.pres *= 0.93; if (O.q > 0 && (O.q -= 30) <= 0) { O.q = 0; O.caja++; aviso(P, `Terminada: ${CAMARAS[O.caja].n.toLowerCase()}. La llave la tienen dos personas que no se hablan.`, 'bien'); }
  const G = guerra(P);
  if (G && O.cobro) { const vende = (P.brutoMar ?? 0) + (P.mineral ?? 0), kg = Math.min((vende * O.cobro) / PAR, Math.max(0, cabeOro(P) - O.kg - O.depo * 0.5)); if (kg > 0 && P.din > kg * PAR) { O.kg += kg; P.din -= kg * PAR; } } else if (!G && O.cobro) O.cobro = 0;
  if (G) { let e = 0; for (const r of P.mundo.rutas) { const p = CIUDADES[r.k].pais; e += ['Gales', 'Inglaterra', 'Escocia', 'Francia', 'Bélgica'].includes(p) ? r.n : p === 'Alemania' ? -r.n * 2.5 : CIUDADES[r.k].zona === 'europa' ? -r.n * 0.3 : 0; } O.eq = lim(O.eq + lim(e * 0.22, -2.5, 2.5) - O.eq * 0.03, -100, 100); } else O.eq *= 0.94;
  const quieto = Math.abs(O.eq) < 45, meta = lim(O.caja * 16 + Math.min(24, respaldo(P) * 130) + (P.m.neutral ? 10 : 0) + (quieto && G ? 14 : 0) + Math.min(12, P.inv.clima * 0.12) - O.turbio * 4 + efecto(P, 'fama')); O.fama += (meta - O.fama) * 0.05;
  if (O.caja >= 2 && quieto && ((anyo(P) > 1914.6 && anyo(P) < 1922) || (anyo(P) > 1939.7 && anyo(P) < 1947)) && azar(P) < 0.1 + O.fama / 260) { const libre = (cabeOro(P) - O.kg) * 2 - O.depo, v = Math.min(libre, lote(P) * (0.6 + azar(P) * 1.6)); if (v > 0.5) { if (O.depo < 1) { hecho(P, 'Llega oro de fuera a dormir en Bilbao', 4, null, 'inventado', 'Aquí la historia se separa: una villa neutral, con cámara y sin preguntas, empieza a parecerse a Suiza, pero con lluvia.'); aviso(P, 'Llega el primer oro ajeno. Pide habitación interior.', 'bien'); } O.depo += v; } }
  if (!quieto) O.depo *= 0.93; if (anyo(P) > 1922 && !(anyo(P) > 1939.7 && anyo(P) < 1947)) O.depo *= 0.985; 
}

// ---- decisiones del oro ----
const COMPRAN = { londres: ['Una casa de la City', 22], burdeos: ['Un banco francés', 18], hamburgo: ['Un consignatario alemán', -26], roterdam: ['Un intermediario neerlandés', -4], nuevayork: ['Un banco de Nueva York', 6] };
const kilos = (P) => Math.max(1, Math.round(Math.min(oro(P).kg * 0.35, lote(P) * 4)));
export const COMPRADOR = { id: 'comprador', tipo: 'inventado', varias: true, si: () => false, peso: 4, de: (P) => COMPRAN[P.decision.q][0], titulo: 'Quieren comprar nuestro oro',
  texto: (P) => { const D = P.decision; return `${COMPRAN[D.q][0]} pide ${D.kg} kilos. Paga un ${D.prima} % por encima de lo que corre${guerra(P) ? '. No dice para qué. Tampoco hace falta: en los periódicos hay un mapa' : ' y prefiere que no salga en la Gaceta'}.`; },
  porque: (P) => (guerra(P) ? `Quien está en guerra paga con oro y se queda sin él. Vender a un bando mueve la balanza: ahora estamos «${bando(P).toLowerCase()}».` : 'Cuando los bancos se asustan, el oro sube.'),
  op: (P) => { const D = P.decision, C = COMPRAN[D.q][1], v = Math.round(D.kg * precioOro(P) * (1 + D.prima / 100)), da = (Q) => { const O = oro(Q); O.kg = Math.max(0, O.kg - D.kg); if (guerra(Q)) O.eq = lim(O.eq + C, -100, 100); if (Q.mundo.c[D.q]) Q.mundo.c[D.q].conf = lim(Q.mundo.c[D.q].conf + 6); }; return [
    { t: `Vender ${D.kg} kilos`, n: guerra(P) ? 'El otro bando se entera.' : '', no: (Q) => (oro(Q).kg < D.kg ? 'Ya no queda tanto.' : ''), fijo: 1, ef: { hace: (Q) => { da(Q); Q.din += v; } }, d: `Entran ${v.toLocaleString('es-ES', { useGrouping: 'always' })} pesetas. El oro sale de noche, que es cuando mejor pesa.` },
    { t: 'Pedir el doble de prima', n: 'Pueden irse.', no: (Q) => (oro(Q).kg < D.kg ? 'Ya no queda tanto.' : ''), ef: { hace: (Q) => { if (azar(Q) < (guerra(Q) ? 0.6 : 0.35)) { da(Q); const w = Math.round(D.kg * precioOro(Q) * (1 + D.prima / 50)); Q.din += w; aviso(Q, `Aceptan. Entran ${w.toLocaleString('es-ES', { useGrouping: 'always' })} pesetas.`, 'bien'); } else aviso(Q, 'Se han levantado de la mesa. El café lo hemos pagado nosotros.', 'mal'); } }, d: 'Se ha dicho una cifra y ha habido un silencio. El silencio también cotiza.' },
    { t: 'El oro se queda en casa', ef: { hace: (Q) => { oro(Q).eq *= 0.85; } }, d: 'Han pedido verlo, por lo menos. Se les ha enseñado la puerta, que es muy buena.' }]; } };
/** Decisión con peso: el oro sin papeles. */
export const SINPAPELES = { id: 'sinpapeles', tipo: 'inventado', grave: 1, si: () => false, peso: 6, de: 'Un hombre con dos maletas', titulo: 'Oro sin papeles',
  texto: 'Quiere dejar oro en la cámara y paga el doble. Al abrir la maleta hay monedas de tres países, una bandeja de plata con iniciales y un anillo pequeño. Dice que es herencia. No sabe de quién.', op: [
    { t: 'No se guarda aquí', ef: { animo: 3, hace: (P) => { oro(P).fama = lim(oro(P).fama + 3); } }, d: 'Se ha ido por donde vino. Don Prudencio ha apuntado las iniciales, por si alguien pregunta.' },
    { t: 'Guardarlo y buscar a los dueños', n: 'Llevará años y no dará dinero.', cuesta: 1600, ef: { animo: 5, infl: 3, hace: (P) => { P.m.duenos = P.dia; oro(P).fama = lim(oro(P).fama + 5); } }, d: 'Se han escrito cuarenta cartas a siete ciudades. Han contestado dos.' },
    { t: 'Guardarlo y no preguntar', n: 'Paga bien. Pesa.', ef: { din: 9000, hace: (P) => { const O = oro(P); O.turbio++; O.depo += lote(P); P.m.turbio = P.dia; } }, d: 'La maleta tiene un número. El anillo, también.' }] };
export const DESCUBREN = { id: 'descubren', tipo: 'inventado', grave: 1, si: () => false, peso: 6, de: 'Una mujer de Lovaina', titulo: 'Las iniciales de la bandeja',
  texto: 'Ha cruzado dos fronteras con un papel del notario. Las iniciales de la bandeja son las de su casa, que ya no está. Pregunta si es verdad que en Bilbao no se hacen preguntas.', op: [
    { t: 'Devolverlo todo, y pedir perdón', cuesta: 6000, ef: { animo: 4, infl: 2, hace: (P) => { oro(P).turbio = 0; } }, d: 'Se ha llevado el anillo puesto. Lo demás lo ha dejado en la estación, para quien lo necesite.' },
    { t: 'Decir que no consta', ef: { animo: -9, infl: -6, clima: -4, hace: (P) => { oro(P).turbio += 2; } }, d: 'No consta. Lo ha oído el ujier, y el ujier tiene madre.' }] };
export const MADRIDORO = { id: 'madridoro', tipo: 'inventado', si: () => false, peso: 5, de: 'Ministerio de Hacienda', titulo: 'Madrid quiere que el oro duerma en Madrid',
  texto: (P) => `Un subsecretario ha hecho una cuenta: la villa guarda ${Math.round(oro(P).kg)} kilos. Dice que tanto oro junto y tan lejos le quita el sueño, y que en Madrid hay sótanos muy buenos.`, op: (P) => [
    { t: 'Mandar un tercio', n: 'Se quedan el oro y quedan agradecidos.', ef: { sospecha: -16, infl: 12, hace: (Q) => { oro(Q).kg *= 0.667; } }, d: 'Ha ido en un vagón de bacalao. Nadie lo ha registrado.' },
    { t: 'Prestárselo con recibo', n: 'Cobrará intereses mientras cumplan.', ef: { sospecha: -6, infl: 6, hace: (Q) => { const k = oro(Q).kg * 0.25; oro(Q).kg -= k; Q.credito += k * PAR; } }, d: 'El recibo tiene cuatro sellos y una promesa.' },
    { t: 'Que se queda en Bilbao', n: 'Con influencia se defiende mejor.', infl: P.infl > 14 ? 14 : 0, ef: { sospecha: P.infl > 14 ? 4 : 15, animo: 5 }, d: 'Se le ha invitado a verlo. Ha bajado veinte metros y ha subido convencido, o mareado.' }] };
export const DECISIONES = [COMPRADOR, SINPAPELES, DESCUBREN, MADRIDORO];
export function mirarOro(P) {
  const O = P.oro; if (!O || P.decision || P.dia - P.ultimo < 60) return; const pon = (id, m = {}) => { P.m[id] = P.dia; P.decision = { id, ...m }; };
  if (P.m.turbio && !P.m.descubren && P.dia - P.m.turbio > 700 && O.turbio) return pon('descubren'); if (!P.m.sinpapeles && guerra(P) && O.caja >= 1 && anyo(P) > 1915.3 && azar(P) < 0.15) return pon('sinpapeles');
  if (!P.m.madridoro && respaldo(P) > 0.05 && O.kg > 20 && azar(P) < 0.1) return pon('madridoro');
  if (O.kg > lote(P) && P.dia - (P.m.comprador ?? -999) > (guerra(P) ? 240 : 720) && azar(P) < (guerra(P) || anyo(P) > 1919 ? 0.22 : 0.07)) { const l = Object.keys(COMPRAN), q = l[Math.floor(azar(P) * l.length)]; pon('comprador', { q, kg: kilos(P), prima: 4 + Math.round(azar(P) * (guerra(P) ? 16 : 7)) }); }
}
