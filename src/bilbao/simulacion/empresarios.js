// Empresarios inventados: abren negocios en la villa, crecen, escriben cartas con exigencias, se tienen celos y, si se hartan, cierran y se van de verdad.
// Las personas reales no están aquí: van en personajes.js, solo con lo documentado.
import { aviso, azar, cuando, hay, hecho, linea, planta, casas, poblacion } from './partida.js';
import { EDIFICIOS as E, OBRAS as O } from './catalogo.js';
import { anyo, caro, digno, efecto, escala, flota, nivel, redondo } from './economia.js';
import { hueco } from './privado.js';
const lim = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));

/** gente: quién manda, y quién hereda con los años. marcas: el rótulo cambia. pone: lo que levanta. busto: su foto, en interfaz/fotos/gente. */
export const EMPRESARIOS = {
  penrose: { ramo: 'Mineral para Inglaterra', icono: 'cargadero', desde: [1878, 6], pob: 220, pone: 'mina', tope: 3, gente: [[1876, 'Archibald Penrose', 'de Cardiff', 'penrose'], [1903, 'Maud Penrose', 'su sobrina, que sabe sumar', 'edith']], marcas: [[1876, 'Penrose e Hijas'], [1903, 'Penrose Ore']], lema: 'Compra monte por toneladas y lo devuelve en carbón.', si: (P) => Object.values(P.minas).some((q) => q.n) },
  basaldua: { ramo: 'Minas', icono: 'pico', desde: [1880, 3], pob: 350, pone: 'mina', tope: 3, gente: [[1876, 'Fulgencio Basaldúa', 'el que vio el monte primero', 'basaldua'], [1905, 'Leonor Basaldúa', 'su hija, que lo vio mejor', 'leonor']], marcas: [[1876, 'Minas Basaldúa'], [1905, 'Basaldúa e Hija']], lema: 'Empezó con un burro. El burro tiene calle.', si: (P) => Object.values(P.minas).some((q) => q.n) },
  etxaniz: { ramo: 'Hierro y máquinas', icono: 'horno', desde: [1883, 2], pob: 900, pone: 'taller', tope: 4, gente: [[1876, 'Crisanto Etxaniz', 'fundidor', 'etxaniz'], [1908, 'Crisanto Etxaniz, hijo', 'ingeniero en Lieja', 'etxaniz2']], marcas: [[1876, 'Fundición Etxaniz'], [1901, 'Aceros Etxaniz']], lema: 'Si algo se puede hacer más grande, lo hace, y luego busca para qué.', si: (P) => hay(P, 'taller') },
  ugalde: { ramo: 'Barcos', icono: 'barco', desde: [1886, 4], pob: 1500, pone: 'naviera', tope: 3, gente: [[1876, 'Regina Ugalde', 'viuda y armadora', 'regina'], [1910, 'Regina Ugalde', 'que ha vuelto porque el yerno se mareaba', 'regina']], marcas: [[1876, 'Vapores Ugalde'], [1899, 'Compañía Ugalde de Navegación']], lema: 'Heredó dos barcos y un pésame. Devolvió el pésame.', si: (P) => hay(P, 'naviera') },
  mendiola: { ramo: 'Banca', icono: 'dinero', desde: [1889, 1], pob: 2000, pone: 'banco', tope: 2, gente: [[1876, 'Plácido Mendiola', 'banquero', 'mendiola'], [1911, 'Plácido Mendiola, sobrino', 'banquero también, qué remedio', 'mendiola2']], marcas: [[1876, 'Banca Mendiola'], [1901, 'Banco Mendiola']], lema: 'Presta un paraguas cuando hace sol, y ya se sabe dónde vivimos.', si: (P) => hay(P, 'banco') },
  ituarte: { ramo: 'Luz y tranvías', icono: 'tren', desde: [1896, 9], pob: 3200, pone: 'taller', tope: 3, gente: [[1876, 'Ángela Ituarte', 'electricista de oficio', 'angela']], marcas: [[1876, 'La Chispa Vizcaína'], [1909, 'Hidráulica Ituarte']], lema: 'Ha puesto una bombilla en el portal. La gente va a verla los domingos.', si: (P) => hay(P, 'taller') },
};
const ELLAS = ['edith', 'leonor', 'regina', 'angela'];
const ultimo = (l, P) => l.filter(([a]) => a <= anyo(P)).at(-1) ?? l[0];
export const marca = (P, k) => ultimo(EMPRESARIOS[k].marcas, P)[1];
export const persona = (P, k) => { const [, nombre, quien, busto] = ultimo(EMPRESARIOS[k].gente, P); return { nombre, quien, busto, ella: ELLAS.includes(busto) }; };
/** Contento o contenta, según quién manda. */
const oa = (P, k, t) => (persona(P, k).ella ? t.replace(/o$/, 'a') : t);
const mia = (k) => (c) => c.due === k;
/** Los negocios que tiene abiertos: solares y minas con su nombre. */
export const negociosDe = (P, k) => [...Object.entries(P.casas), ...Object.entries(P.minas)].filter(([, c]) => mia(k)(c)).map(([id]) => id);
export const aqui = (P, k) => !!P.jefes?.[k] && P.jefes[k].ido === undefined;
export const presentes = (P) => Object.keys(P.jefes ?? {}).filter((k) => aqui(P, k));
export const humorDe = (h) => (h > 65 ? 'De buenas con usted' : h > 45 ? 'En calma' : h > 28 ? 'De mal humor' : 'Con las maletas hechas');
const anima = (P, k, v) => { P.jefes[k].humor = lim(P.jefes[k].humor + v); };
const rival = (P, k) => presentes(P).filter((q) => q !== k).sort((a, b) => negociosDe(P, b).length - negociosDe(P, a).length)[0];

/** Por qué está como está. Sale en su ficha, línea a línea. */
export function motivos(P, k) {
  const d = EMPRESARIOS[k], mina = d.pone === 'mina', t = P.tasas, L = [['Tasa del mineral', -(t.arbitrio - 0.5) * (mina ? 40 : 10)], ['Jornales', -(t.jornal - digno(P)) * (d.pone === 'banco' ? 4 : 16)], ['Tensión en el trabajo', -(P.tension - 32) * 0.3], ['Confianza del dinero', (P.inv.clima - 50) * 0.35], ['Huelga', efecto(P, 'huelga') ? -14 : 0], ['La ría', d.pone === 'naviera' || k === 'penrose' ? (linea(P, 'hierro') ? 9 : -9) : 0], ['Trenes y puentes', (linea(P, 'tren') ? 3 : 0) + (linea(P, 'arenal') ? 2 : 0) + (linea(P, 'puentev') ? 3 : 0)], ['Nadie le ha dado nada', -Math.min(26, ((P.dia - (P.jefes[k].alegre ?? P.jefes[k].desde)) / 360) * 3.5)], ['La competencia tiene más negocios', negociosDe(P, k).length < Math.max(0, ...presentes(P).filter((q) => q !== k).map((q) => negociosDe(P, q).length)) ? -7 : 0], ['Una multa reciente', P.jefes[k].multa > P.dia ? -10 : 0]];
  return L.map(([n, v]) => [n, Math.round(v)]).filter(([, v]) => v);
}
const meta = (P, k) => lim(52 + motivos(P, k).reduce((t, [, v]) => t + v, 0));

function crece(P, k) {
  const d = EMPRESARIOS[k], n = negociosDe(P, k).length; if (n >= d.tope) return false; let sitio;
  if (d.pone === 'mina') { const libre = P.L.minas.find((m) => !P.minas[m.id]), suya = Object.entries(P.minas).find(([, q]) => q.n > 0 && !q.due); if (libre && P.gente.obrera > 120 * (Object.keys(P.minas).length + 1)) { sitio = libre; planta(P, 'corta', libre.id, { priv: 1, due: k }); } else if (suya) { sitio = P.L.minas.find((m) => m.id === suya[0]); suya[1].due = k; const pago = redondo(1800 * escala(P)); P.din += pago; aviso(P, `${marca(P, k)} compra la concesión de una mina y paga ${pago.toLocaleString('es-ES', { useGrouping: 'always' })} pesetas. La tasa sigue siendo de la villa.`, 'bien'); } else return false; }
  else { const nombre = E[d.pone]; if (!nombre) return false; sitio = hueco(P, d.pone); if (!sitio) { const l = casas(P, d.pone).find(([, c]) => c.priv && !c.due && c.q <= 0); if (!l) return false; l[1].due = k; sitio = P.L.solares.get(+l[0]); } else planta(P, d.pone, sitio.id, { priv: 1, due: k }); if (d.pone === 'naviera') P.flota.otros += 2; }
  P.jefes[k].crecio = P.dia; const m = negociosDe(P, k).length; if (m > 1) hecho(P, m === 2 ? `${marca(P, k)} ya no es un negocio, son dos` : `${marca(P, k)} abre otro negocio y va por ${m}`, 2, [sitio.x, sitio.y], 'inventado', persona(P, k).nombre.split(',')[0] + ' está a gusto en la villa, y cuando alguien está a gusto ocupa sitio.'); return true;
}
/** Se va: cierra lo suyo y deja un hueco en las cuentas y en la calle. */
export function irse(P, k, porque = 'dice que en Santander escuchan mejor') {
  const J = P.jefes[k], ids = negociosDe(P, k), n = ids.length, nom = marca(P, k); let s = null;
  for (const id of ids) if (P.casas[id]) { s = P.L.solares.get(+id); delete P.casas[id]; P.cambios.push(+id); } else if (P.minas[id]) delete P.minas[id].due; // la mina se queda: el monte no cabe en la maleta
  J.ido = P.dia; J.n = n; const d = EMPRESARIOS[k], f = 0.03 + n * 0.02, donde = d.pone === 'mina' ? 'mina' : d.pone === 'taller' ? 'hierro' : d.pone === 'naviera' ? 'puerto' : 'comercio'; P.efectos.push({ k: donde, v: -f, hasta: P.dia + 540 }, { k: 'clima', v: -5, hasta: P.dia + 360 }); if (d.pone === 'naviera') P.flota.otros = Math.max(0, P.flota.otros - 2 * n);
  P.inv.loc *= 0.97; P.animo = lim(P.animo - 2); hecho(P, `${nom} se va de Bilbao`, 5, s && [s.x, s.y], 'inventado', `${persona(P, k).nombre} cierra ${n === 1 ? 'su negocio' : n ? `sus ${n} negocios` : 'el despacho'} y ${porque}. En la puerta queda un cartel: «Nos trasladamos».`); aviso(P, `${nom} se va, y se lleva hasta el felpudo.`, 'mal');
}

// ---- cartas ----
const negocio = { mina: 'la mina', taller: 'el taller', naviera: 'los barcos', banco: 'el banco' };
export const PIDE = {
  tasa: { si: (P, k) => EMPRESARIOS[k].pone === 'mina' && P.tasas.arbitrio > 0.3, pide: 'que baje la tasa del mineral', t: 'Bajar la tasa', ef: { arbitrio: -0.1, clima: 3 }, logra: 'una tasa más baja' },
  jornal: { si: (P, k) => EMPRESARIOS[k].pone !== 'banco' && P.tasas.jornal > 2, pide: 'que la villa deje de recomendar jornales tan altos, «por el bien de los propios obreros»', t: 'Bajar el jornal', ef: { jornal: -0.25, tension: 9, animo: -4, clima: 3 }, logra: 'jornales más bajos' },
  dinero: { si: () => true, pide: (P, k) => `una ayuda para ampliar ${negocio[EMPRESARIOS[k].pone]}`, t: 'Dar la ayuda', cuesta: 2600, ef: { clima: 2 }, crece: 1, celos: 1, logra: 'dinero de la villa para ampliar' },
  humo: { si: (P, k) => ['taller', 'mina'].includes(EMPRESARIOS[k].pone) && anyo(P) > 1884, pide: 'que nadie mida el humo ni pregunte por el agua del lavadero', t: 'No medir nada', ef: { dura: [['salud', -7, 24]], sospecha: 2, clima: 3 }, logra: 'que nadie mida el humo' },
  rival: { si: (P, k) => presentes(P).length > 1, pide: (P, k) => `que no se le dé un solar más a ${marca(P, rival(P, k))}`, t: 'Cerrarle la puerta a la competencia', ef: { clima: -4 }, veto: 1, logra: 'cerrarle la puerta a la competencia' },
  guardias: { si: (P) => P.tension > 42, pide: 'guardias en la puerta y ninguna reunión en la taberna', t: 'Poner guardias', cuesta: 700, ef: { tension: 7, animo: -5, clima: 4 }, logra: 'guardias en la puerta' },
  balandro: { si: (P, k) => ['ugalde', 'mendiola', 'penrose'].includes(k) && anyo(P) > 1890, pide: 'que las regatas pasen por delante de su casa', t: 'Mover las regatas', cuesta: 500, ef: { animo: -1 }, logra: 'las regatas en su ventana' },
  escuela: { si: (P, k) => ['etxaniz', 'ituarte'].includes(k) && poblacion(P) > 1500, pide: 'una escuela de noche para sus aprendices, y que la pague otro', t: 'Pagarla la villa', cuesta: 1800, ef: { animo: 5, tension: -4, dura: [['hierro', 0.04, 48]] }, celos: 1, logra: 'una escuela de noche' },
};
const texto = (v, ...a) => (typeof v === 'function' ? v(...a) : v);
export const CARTA = { id: 'empresario', tipo: 'inventado', varias: true, si: () => false, peso: 2, carta: 1,
  de: (P) => marca(P, P.decision.k), titulo: (P) => `Carta de ${persona(P, P.decision.k).nombre}`,
  texto: (P) => { const { k, que } = P.decision, n = negociosDe(P, k).length, h = P.jefes[k].humor; return `«Señor alcalde: ${marca(P, k)} tiene aquí ${n === 1 ? 'un negocio' : `${n} negocios`} y mucho cariño a esta ría. Le pido ${texto(PIDE[que].pide, P, k)}. ${h < 40 ? 'En Santander ya me lo han ofrecido, con café.' : h < 60 ? 'Si no puede ser, miraré otros puertos. Sin rencor.' : 'Sé que lo entenderá, porque siempre nos hemos entendido.'}»`; },
  porque: (P) => { const k = P.decision.k, m = motivos(P, k).sort((a, b) => a[1] - b[1])[0]; return `Está ${humorDe(P.jefes[k].humor).toLowerCase()}${m && m[1] < -3 ? `. Lo que más le pesa: ${m[0].toLowerCase()}` : ''}.`; },
  op: (P) => { const { k, que } = P.decision, D = PIDE[que], r = rival(P, k), h = P.jefes[k].humor, ojo = h < 45 ? 'Puede que se vaya.' : 'Se enfada.', con = (a) => (Q) => responde(Q, k, que, a); return [
    { t: D.t, n: D.celos && r ? `${persona(P, r).nombre} pedirá lo mismo.` : `Se queda ${oa(P, k, 'contento')}.`, cuesta: D.cuesta, ef: { ...D.ef, hace: con('si') }, d: `${persona(P, k).nombre} consigue ${D.logra}. En la villa lo llaman diálogo.` },
    { t: 'Invitar a comer y no prometer nada', n: 'Gana tiempo.', cuesta: 250, ef: { hace: con('comida') }, d: 'La comida duró cuatro horas. Cada parte dice que ganó la otra.' },
    { t: 'Decir que no', n: ojo, ef: { animo: 2, hace: con('no') }, d: `El alcalde dice que no. En ${marca(P, k)} hoy no han dado los buenos días.` },
    { t: 'Publicar la carta en la Gaceta', n: h < 60 ? 'Puede que se vaya.' : 'Se enfada mucho.', ef: { animo: 6, clima: -3, hace: con('publica') }, d: 'La Gaceta publica la carta entera, con sus faltas. Los vecinos la recortan.' }]; } };
function responde(P, k, que, a) {
  const J = P.jefes[k], D = PIDE[que]; if (!aqui(P, k)) return; anima(P, k, { si: 24, comida: 5, no: -19, publica: -32 }[a]);
  if (a === 'si') { J.alegre = P.dia; J.dado = (J.dado ?? 0) + 1; if (D.crece) crece(P, k); if (D.veto) { const r = rival(P, k); if (r) { P.jefes[r].veto = P.dia + 1080; anima(P, r, -26); aviso(P, `${marca(P, r)} se queda sin solares tres años. Pregunta quién ha comido con quién.`, 'mal'); } } if (D.celos) { const otros = presentes(P).filter((q) => q !== k); for (const q of otros) anima(P, q, -11); if (otros.length) aviso(P, `${persona(P, otros[P.dia % otros.length]).nombre}: «Yo también tengo sentimientos». Pide lo mismo, o más, por el disgusto.`, 'otro'); } return; }
  if (a !== 'comida' && J.humor < 42 && azar(P) < (42 - J.humor) / 42 + 0.12) irse(P, k);
}
/** Trampas: siempre de gente inventada. */
export const TRAMPA = { id: 'trampa', tipo: 'inventado', varias: true, si: () => false, peso: 3,
  de: 'El guardamuelles', titulo: (P) => `Las cuentas de ${marca(P, P.decision.k)} no pesan igual`,
  texto: (P) => { const k = P.decision.k, p = EMPRESARIOS[k].pone; return `${p === 'mina' ? `La balanza de ${marca(P, k)} marca siempre un poco menos. Se ha subido el guardamuelles y ha adelgazado nueve kilos.` : p === 'naviera' ? `${marca(P, k)} ha declarado cuarenta barriles de bacalao. El barco olía a tabaco y el bacalao, a puro.` : p === 'banco' ? `En ${marca(P, k)} hay dos libros de cuentas. El segundo está mejor escrito.` : `${marca(P, k)} compra nuestra agua con un contador que gira hacia atrás los domingos.`} La villa lleva meses cobrando de menos.`; },
  op: (P) => { const k = P.decision.k; return [
    { t: 'Multa y publicarlo', ef: { din: 3800, animo: 5, tension: -4, hace: (Q) => { anima(Q, k, -30); Q.jefes[k].multa = Q.dia + 720; if (Q.jefes[k].humor < 30 && azar(Q) < 0.5) irse(Q, k, 'dice que aquí no se respeta la contabilidad creativa'); } }, n: P.jefes[k].humor < 55 ? 'Puede que se vaya.' : 'Se enfada mucho.', d: 'Paga con monedas pequeñas. Han tardado dos días en contarlas.' },
    { t: 'Que pague lo que debe, sin ruido', ef: { din: 2000, hace: (Q) => anima(Q, k, -10) }, d: 'Lo ha llamado «un ajuste». Ha ajustado.' },
    { t: 'No haber visto nada', n: 'Lo sabrá más gente de la que cree.', ef: { sospecha: 6, animo: -4, hace: (Q) => { anima(Q, k, 14); for (const q of presentes(Q)) if (q !== k) anima(Q, q, -6); } }, d: 'El guardamuelles tampoco ha visto nada. Lo ha contado en tres tabernas.' }]; } };
/** Dos que se pelean por lo mismo. */
export const PELEA = { id: 'pelea', tipo: 'inventado', varias: true, si: () => false, peso: 3,
  de: (P) => `${marca(P, P.decision.k)} y ${marca(P, P.decision.r)}`, titulo: 'Una silla para dos',
  texto: (P) => { const a = persona(P, P.decision.k).nombre, b = persona(P, P.decision.r).nombre; return `${a} y ${b} quieren presidir la misma junta y sentarse en el mismo palco. Se han saludado mirando a la pared. Las dos familias preguntan de qué lado está la villa.`; },
  op: (P) => { const { k, r } = P.decision, gana = (a, b) => (Q) => { anima(Q, a, 18); anima(Q, b, -20); }; return [
    { t: `Con ${persona(P, k).nombre}`, n: `${persona(P, r).nombre} lo apunta.`, ef: { hace: gana(k, r) }, d: `${persona(P, k).nombre} sonríe. ${persona(P, r).nombre} ha pedido un mapa de Santander.` }, { t: `Con ${persona(P, r).nombre}`, n: `${persona(P, k).nombre} lo apunta.`, ef: { hace: gana(r, k) }, d: 'El palco ya tiene quien lo ocupe. En el de al lado tosen toda la ópera.' },
    { t: 'Un palco doble y una junta con dos presidentes', cuesta: 1400, ef: { hace: (Q) => { anima(Q, k, 4); anima(Q, r, 4); } }, d: 'La junta se reúne el doble y decide la mitad.' }]; } };

/** Una vez al mes: quién llega, quién crece, quién se cansa y quién escribe. */
export function mesEmpresarios(P) {
  const G = (P.jefes ??= {}); for (const k of Object.keys(G)) {
    const J = G[k]; if (J.ido !== undefined) { if (P.dia - J.ido > 2520) delete G[k]; continue; }
    J.humor += (meta(P, k) - J.humor) * 0.06; const quien = persona(P, k).nombre, m = marca(P, k); if (J.quien && J.quien !== quien && J.quien !== 'Edith Penrose') { hecho(P, `${quien} toma el mando de ${m}`, 2, null, 'inventado', 'Las empresas también heredan: los barcos, las deudas y la silla.'); aviso(P, `${quien} hereda ${m}.`, 'otro'); } J.quien = quien;
    if (J.humor < 13 && P.dia - J.desde > 540 && azar(P) < 0.2) { irse(P, k, 'se lleva las cajas a otro puerto'); continue; }
    if (J.humor > 42 && !(J.veto > P.dia) && P.inv.clima > 38 && P.dia - (J.crecio ?? J.desde) > 540 && azar(P) < 0.03 + J.humor / 1400) crece(P, k);
  }
  const otro = P.m.jefe ?? -999; if (P.dia - otro > 300 && azar(P) < 0.3) { const k = Object.keys(EMPRESARIOS).find((q) => { const d = EMPRESARIOS[q]; return !G[q] && P.dia >= cuando(...d.desde) && poblacion(P) >= d.pob && P.inv.clima > 38 && d.si(P); }); if (k) { G[k] = { desde: P.dia, humor: 58, quien: persona(P, k).nombre }; P.m.jefe = P.dia; crece(P, k); const p = persona(P, k); hecho(P, `${p.nombre} abre «${marca(P, k)}»`, 4, null, 'inventado', EMPRESARIOS[k].lema); aviso(P, `${p.nombre}, ${p.quien}, se instala en la villa: ${marca(P, k)}.`, 'bien'); } }
  if (P.decision || P.dia - P.ultimo < 60 || P.dia - (P.m.escribe ?? -999) < 330) return; const l = presentes(P).filter((k) => negociosDe(P, k).length && P.dia - (G[k].escribio ?? G[k].desde) > 420); if (!l.length || azar(P) > 0.32) return;
  const k = l[Math.floor(azar(P) * l.length)], r = azar(P), n = negociosDe(P, k).length; P.m.escribe = G[k].escribio = P.dia;
  if (r < 0.2 && n > 1 && P.dia - (P.m.trampa ?? -9999) > 1440) { P.m.trampa = P.dia; P.decision = { id: 'trampa', k }; } else if (r < 0.36 && presentes(P).length > 1 && P.dia - (P.m.pelea ?? -9999) > 1440) { P.m.pelea = P.dia; P.decision = { id: 'pelea', k, r: rival(P, k) }; }
  else { const q = Object.keys(PIDE).filter((x) => PIDE[x].si(P, k) && x !== G[k].pidio); G[k].pidio = q[Math.floor(azar(P) * q.length)]; P.decision = { id: 'empresario', k, que: G[k].pidio }; }
}
/** Lo que pagan y mueven entre todos, para su hoja. */
export const suman = (P) => presentes(P).reduce((t, k) => t + negociosDe(P, k).length, 0);
void O; void caro; void flota; void nivel;
