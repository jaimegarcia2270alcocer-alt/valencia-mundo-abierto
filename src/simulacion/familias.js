// Seis familias inventadas a las que se sigue durante generaciones. Encuentran trabajo, pierden la casa, ahorran, se van o vuelven según cómo vaya la ciudad de verdad.
import { ESTAMPAS, VARIAS } from './estampas.js';
import { ZONA } from './red.js';

const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
/** gente: [nombre, año en que nace, «a» u «o»]. nivel: 0 jornaleros, 1 obreros, 2 titulados. */
export const FAMILIAS = {
  soler: { nombre: 'Los Soler', de: 'De Patraix de toda la vida. Tienen ocho hanegadas de huerta y muchas opiniones.', pob: 0, nivel: 0, curro: 'tierra', casa: 'barraca', gente: [['Amparo', 1926, 'a'], ['Vicenta', 1951, 'a'], ['Empar', 1979, 'a'], ['Neus', 2007, 'a'], ['Vicent', 2035, 'o'], ['Amparo', 2063, 'a']] },
  cano: { nombre: 'Los Cano', de: 'De un pueblo de Jaén que se quedó sin nadie. Llegaron con dos maletas y una dirección mal apuntada.', pob: 90, nivel: 0, curro: 'obra', casa: 'chabola', gente: [['Rosario', 1934, 'a'], ['Paco', 1958, 'o'], ['Sara', 1986, 'a'], ['Adrián', 2014, 'o'], ['Rosario', 2042, 'a'], ['Paco', 2070, 'o']] },
  ferrer: { nombre: 'Los Ferrer', de: 'Ponen una tienda antes de saber qué vender. Fían, pero apuntan.', pob: 220, nivel: 1, curro: 'tienda', casa: 'alquiler', gente: [['Ramiro', 1921, 'o'], ['Maricarmen', 1949, 'a'], ['Carles', 1977, 'o'], ['Júlia', 2006, 'a'], ['Ramiro', 2034, 'o'], ['Clara', 2062, 'a']] },
  monzo: { nombre: 'Los Monzó', de: 'De la sedera. Si hay una reunión, están; si no la hay, la convocan.', pob: 330, nivel: 1, curro: 'fabrica', casa: 'alquiler', gente: [['Toni', 1936, 'o'], ['Encarna', 1961, 'a'], ['Irene', 1989, 'a'], ['Pau', 2017, 'o'], ['Toni', 2045, 'o'], ['Irene', 2073, 'a']] },
  vidal: { nombre: 'Los Vidal', de: 'La maestra nueva y los suyos. Llegaron con más libros que muebles.', pob: 620, nivel: 2, curro: 'oficina', casa: 'alquiler', gente: [['Consuelo', 1932, 'a'], ['Andrés', 1959, 'o'], ['Laia', 1987, 'a'], ['Marc', 2016, 'o'], ['Consuelo', 2044, 'a'], ['Andreu', 2072, 'o']] },
  quispe: { nombre: 'Los Quispe', de: 'De Guayaquil. Lucía vino para dos años y ya tiene pase de falla.', pob: 3000, anyo: 1999, nivel: 0, curro: 'obra', casa: 'alquiler', gente: [['Lucía', 1972, 'a'], ['Kevin', 1998, 'o'], ['Amaru', 2026, 'o'], ['Lucía', 2054, 'a']] },
};
export const CASAS = { barraca: 'En su barraca', chabola: 'En una chabola', alquiler: 'De alquiler', propia: 'En su piso', fuera: 'Fuera de la ciudad' };
export const CURROS = { tierra: 'Trabaja la huerta', fabrica: 'En la fábrica', tienda: 'En su tienda', obra: 'A jornal', oficina: 'Con estudios y despacho', paro: 'Sin trabajo' };

export const quienEs = (f) => FAMILIAS[f.id].gente[Math.min(f.gen, FAMILIAS[f.id].gente.length - 1)];
const N = (f) => quienEs(f)[0], O = (f) => quienEs(f)[2], EL = (f) => (O(f) === 'a' ? 'La' : 'El');
export const losDe = (f) => FAMILIAS[f.id].nombre.replace('Los', 'los');
const hijo = (f) => FAMILIAS[f.id].gente[f.gen + 1];
const casaDe = (P, f) => P.red.parcelas.get(f.p);
const mueve = (f, ahorro, animo) => { f.ahorro = limitar(f.ahorro + ahorro, 0, 100); f.animo = limitar(f.animo + animo, 0, 100); };

/** Busca piso de su nivel. Devuelve si lo encuentra. */
function buscaCasa(P, f) {
  const l = [...P.red.parcelas.values()].filter((p) => p.z === ZONA.VIVIENDA && p.n && !p.dano && !p.obra), suyas = l.filter((p) => (p.e ?? 1) === f.nivel), v = suyas.length ? suyas : l; if (!v.length) return false;
  f.p = v[Math.floor(P.azar() * v.length)].id; return true;
}
const calle = (P, f) => { const p = casaDe(P, f), t = p && P.red.tramos.get(p.t); return t?.nombre || 'su calle'; };

/** Una frase que esta partida no haya usado todavía; cuando se acaban, vuelta a empezar. */
function frase(P, f, id) {
  const G = P.gente, l = VARIAS[id], c = { N: N(f), C: calle(P, f), O: O(f), curro: f.curro }; let libres = l.map((_, i) => i).filter((i) => !G.dichas.includes(`${id}${i}`));
  if (!libres.length) { G.dichas = G.dichas.filter((x) => !(x.startsWith(id) && /^\d+$/.test(x.slice(id.length)))); libres = l.map((_, i) => i); }
  const i = libres[Math.floor(P.azar() * libres.length)]; G.dichas.push(`${id}${i}`); return l[i](c);
}
// peso: lo probable que es. si(P, f): cuándo puede pasar. hace(P, f): lo cambia y devuelve la frase.
const HITOS = [
  { id: 'piso', peso: 5, si: (P, f) => f.casa === 'chabola' && f.ahorro > 16, hace: (P, f) => { if (!buscaCasa(P, f)) return ''; f.casa = 'alquiler'; mueve(f, -8, 26); return `${EL(f)} ${N(f)} tiene llaves. Un piso en ${calle(P, f)}, con grifo. Lo ha abierto y cerrado cuarenta veces.`; } },
  { id: 'compra', peso: 3, si: (P, f) => f.casa === 'alquiler' && f.ahorro > 46, hace: (P, f) => { f.casa = 'propia'; mueve(f, -28, 14); return frase(P, f, 'compra'); } },
  { id: 'desahucio', peso: 5, si: (P, f) => f.casa === 'alquiler' && f.ahorro < 6 && P.alquiler > 1.25, hace: (P, f) => { f.casa = P.anyo() < 1985 ? 'chabola' : 'alquiler'; f.marcas.fuera = P.anyo(); mueve(f, 12, -26); if (f.casa === 'alquiler') buscaCasa(P, f); P.efecto({ vecinos: -1, malestar: 2 }); return f.casa === 'chabola' ? `Le han subido el alquiler a ${N(f)} y no llega. Esta noche ${losDe(f)} duermen en una casa de lata, junto a la fábrica.` : `A ${N(f)} le han subido el alquiler y se muda más lejos, a ${calle(P, f)}. Las cajas del súper pesan más de lo que parece.`; } },
  { id: 'despido', peso: 4, si: (P, f) => !['paro', 'tierra', 'tienda'].includes(f.curro) && P.azar() < P.paroNivel[f.nivel] / 60, hace: (P, f) => { f.antes = f.curro; f.curro = 'paro'; mueve(f, 0, -16); return frase(P, f, 'despido'); } },
  { id: 'empleo', peso: 6, si: (P, f) => f.curro === 'paro' && P.azar() < 1 - P.paroNivel[f.nivel] / 20, hace: (P, f) => { f.curro = f.nivel === 2 ? 'oficina' : f.nivel === 1 || P.cuenta.taller > P.cuenta.huerta ? 'fabrica' : 'obra'; mueve(f, 4, 18); return frase(P, f, 'empleo'); } },
  { id: 'tierra', peso: 4, si: (P, f) => f.curro === 'tierra' && P.precios.hortaliza / P.base.hortaliza > 1.15, hace: (P, f) => { mueve(f, 12, 8); return frase(P, f, 'tierra'); } },
  { id: 'tierramala', peso: 3, si: (P, f) => f.curro === 'tierra' && P.cuenta.campos < 25, hace: (P, f) => { f.curro = 'obra'; f.casa = f.casa === 'barraca' ? 'alquiler' : f.casa; buscaCasa(P, f); f.marcas.tierra = P.anyo(); mueve(f, 20, -24); return `${N(f)} ha vendido el último campo. Donde estaban los cacaus habrá una acera. «Al menos, que la barran», dice.`; } },
  { id: 'tienda', peso: 3, si: (P, f) => f.curro === 'tienda' && P.demanda.comercio > 15, hace: (P, f) => { mueve(f, 14, 8); return frase(P, f, 'tienda'); } },
  { id: 'cierra', peso: 3, si: (P, f) => f.curro === 'tienda' && P.demanda.comercio < -15 && f.ahorro < 40, hace: (P, f) => { f.curro = 'paro'; mueve(f, -8, -22); return `Persiana bajada en la tienda de los Ferrer. En el cristal pone «Volvemos en cinco minutos» desde hace tres semanas.`; } },
  { id: 'coche', peso: 2, una: true, si: (P, f) => f.ahorro > 34 && P.pibCap > 28000, hace: (P, f) => { mueve(f, -12, 9); return frase(P, f, P.anyo() < 1980 ? 'coche' : 'coche2'); } },
  { id: 'tele', peso: 2, una: true, si: (P, f) => f.ahorro > 25 && P.anyo() < 1975, hace: (P, f) => { mueve(f, -5, 6); return frase(P, f, 'tele'); } },
  { id: 'ruido', peso: 3, si: (P, f) => (casaDe(P, f)?.ruido ?? 0) > 13, hace: (P, f) => { mueve(f, 0, -8); return frase(P, f, 'ruido'); } },
  { id: 'medico', peso: 2, si: (P, f) => f.casa !== 'chabola' && casaDe(P, f) && !casaDe(P, f).da && P.pob > 900, hace: (P, f) => { mueve(f, 0, -7); return frase(P, f, 'medico'); } },
  { id: 'barrio', peso: 2, si: (P, f) => (casaDe(P, f)?.da ?? 0) > 14, hace: (P, f) => { mueve(f, 0, 8); return frase(P, f, 'barrio'); } },
  { id: 'lucha', peso: 4, si: (P, f) => f.id === 'monzo' && P.lucha.malestar > 42, hace: (P, f) => { mueve(f, -3, 4); P.lucha.malestar = limitar(P.lucha.malestar + 2, 0, 100); return P.leyes.sindicatos < 2 && !f.marcas.coro ? (f.marcas.coro = P.anyo(), `${N(f)} ha organizado un ensayo del coro. Son ochenta, nadie canta y todos votan a mano alzada.`) : frase(P, f, 'lucha'); } },
  { id: 'chabola', peso: 3, si: (P, f) => f.casa === 'chabola' && f.ahorro < 16, hace: (P, f) => { mueve(f, 4, -6); return frase(P, f, 'chabola'); } },
  { id: 'emigra', peso: 4, si: (P, f) => f.casa !== 'fuera' && f.id !== 'soler' && f.curro === 'paro' && f.animo < 26, hace: (P, f) => { f.casa = 'fuera'; f.marcas.fuera = P.anyo(); f.p = null; P.efecto({ vecinos: -1 }); return P.anyo() < 1976 ? `${N(f)} se va a Alemania con un contrato que no entiende y un chorizo que sí. Escribirá.` : `${N(f)} hace la maleta. «Dos años y vuelvo», dice, como dijeron todos.`; } },
  { id: 'vuelve', peso: 5, si: (P, f) => f.casa === 'fuera' && P.anyo() > (f.marcas.fuera ?? 0) + 2 && P.paro < 6, hace: (P, f) => { if (!buscaCasa(P, f)) return ''; f.casa = 'alquiler'; f.curro = f.nivel === 2 ? 'oficina' : 'fabrica'; mueve(f, 35, 30); return `${N(f)} ha vuelto con ahorros y un abrigo que aquí no va a usar. Dice que lo de fuera estaba bien, pero que no había luz.`; } },
  { id: 'fiesta', peso: 1.5, si: (P, f) => P.fiestas.includes('fallas') && P.luna() % 12 === 2, hace: (P, f) => { mueve(f, -2, 9); return frase(P, f, 'fiesta'); } },
  { id: 'riada', peso: 8, si: (P, f) => !!casaDe(P, f)?.dano && !casaDe(P, f).fuego, hace: (P, f) => { f.marcas.barro = P.anyo(); mueve(f, -16, -20); return `El agua llegó al segundo escalón en casa de ${N(f)}. Han sacado el barro a cubos. La foto de la boda se ha salvado.`; } },
  { id: 'paseo', peso: 2, si: (P, f) => { const p = casaDe(P, f); return !!p && !!P.red.tramos.get(p.t)?.peatonal; }, hace: (P, f) => { mueve(f, 0, 9); return `Desde que no pasan coches por ${calle(P, f)}, ${N(f)} baja una silla a la fresca. Ya hay once sillas y un campeonato de dominó.`; } },
  { id: 'llega', peso: 2, si: (P, f) => f.animo > 66, hace: (P, f) => { mueve(f, 3, 0); return frase(P, f, 'llega'); } },
  { id: 'ampliar', peso: 1.6, si: (P, f) => f.animo > 40 && f.casa !== 'chabola', hace: (P, f) => { mueve(f, -2, 4); return frase(P, f, 'ampliar'); } },
  { id: 'estampa', peso: 5, si: (P, f) => libresEstampas(P, f).length > 0, hace: (P, f) => { const l = libresEstampas(P, f), i = l[Math.floor(P.azar() * l.length)]; P.gente.dichas.push(`e${i}`); mueve(f, 0, 2); return ESTAMPAS[i][2]({ N: N(f), C: calle(P, f), O: O(f) }); } },
  { id: 'susto', peso: 1.2, si: (P, f) => f.ahorro > 22, hace: (P, f) => { mueve(f, -18, -7); return frase(P, f, 'susto'); } },
  { id: 'harto', peso: 2, si: (P, f) => f.animo < 28, hace: (P, f) => { mueve(f, 0, 4); P.efecto({ vecinos: -0.5 }); return frase(P, f, 'harto'); } },
];

const libresEstampas = (P, f) => ESTAMPAS.map((_, i) => i).filter((i) => { const [a, b, , c] = ESTAMPAS[i], y = P.anyo(); return y >= a && y <= b && !P.gente.dichas.includes(`e${i}`) && (!c || c(f, P)); });

export const nuevaGente = () => ({ familias: [], ultima: -9, radio: [], dichas: [] });

/** Apunta algo que se comenta por la calle. Si ha pasado en un sitio, se puede ir a verlo. */
export function comenta(P, texto, sitio, de = '') {
  P.gente.radio.unshift({ mes: P.mes(), luna: P.luna(), texto, de, ...(sitio ? { x: Math.round(sitio.x), y: Math.round(sitio.y) } : {}) }); P.gente.radio.length = Math.min(40, P.gente.radio.length);
}
function cuenta(P, f, texto) { f.vida.unshift([P.mes(), texto]); f.vida.length = Math.min(18, f.vida.length); P.gente.ultima = P.luna(); comenta(P, texto, casaDe(P, f), f.id); }

const MISMO = ['que hace lo mismo que se ha hecho siempre en esa casa, pero más deprisa', 'que ha cambiado las cortinas, la radio y las normas, en ese orden', 'que juró no parecerse nunca a sus padres y ya dice sus mismas frases', 'que ha heredado las llaves, las recetas y las rodillas', 'que lleva diez años diciendo que se va y ha pintado el pasillo', 'que ha puesto en la puerta un timbre nuevo y la misma mala leche', 'que cocina peor y escucha mejor'];

/** Los hijos cogen el relevo: lo que consigan depende de la escuela, la politécnica y lo que se ahorró en casa. */
function relevo(P, f) {
  const antes = N(f), escuela = casaDe(P, f)?.esc || f.marcas.escuela, uni = P.hechos.includes('politecnico') || f.marcas.beca, de = f.nivel; f.gen++;
  f.nivel = escuela && (de > 0 ? uni : true) && f.ahorro > 18 ? Math.min(2, de + 1) : f.ahorro < 6 && P.paro > 9 ? Math.max(0, de - 1) : de;
  if (f.curro !== 'tienda' && f.curro !== 'tierra') f.curro = ['obra', 'fabrica', 'oficina'][f.nivel]; else if (f.nivel === 2) f.curro = 'oficina';
  f.hechos = []; f.animo = limitar(f.animo * 0.5 + 27, 0, 100); if (f.casa !== 'fuera' && f.casa !== 'barraca') { buscaCasa(P, f); if (f.casa === 'propia') f.casa = 'alquiler'; }
  const rencor = f.marcas.tirada ? ` En casa todavía se cuenta el día que tiraron la suya, en ${f.marcas.tirada}.` : f.marcas.beca ? ' Lleva en la cartera, doblada, la carta de la beca.' : f.marcas.barro ? ` En la escalera sigue la marca del agua de ${f.marcas.barro}.` : '';
  cuenta(P, f, `${[`${antes} ya solo mira obras`, `${antes} ha dejado la casa en otras manos y se ha quedado con la silla buena`, `${antes} se jubila y ha avisado de que piensa opinar`][(f.gen + f.id.length) % 3]}. Ahora la casa la lleva ${N(f)}, ${f.nivel > de ? (f.nivel === 2 ? `que es ${O(f) === 'a' ? 'la primera' : 'el primero'} de la familia con un título en la pared` : 'que ha aprendido un oficio en la escuela del barrio') : f.nivel < de ? 'que tenía que estudiar y está cargando cajas' : MISMO[(f.gen * 5 + f.id.length * 3 + antes.length) % MISMO.length]}.${rencor}`);
}

/** Cada mes. Como mucho una noticia de familia cada dos meses. */
export function cerrarGente(P) {
  const G = P.gente, V = P.vida;
  for (const [id, F] of Object.entries(FAMILIAS)) if (P.pob >= F.pob && P.anyo() >= (F.anyo ?? 0) && !G.familias.some((f) => f.id === id) && P.luna() > G.ultima + 1) {
    const f = { id, gen: Math.max(0, F.gente.findLastIndex(([, a]) => P.anyo() >= a + 20)), nivel: F.nivel, curro: F.curro, casa: F.casa, p: null, ahorro: 12, animo: 52, hechos: [], marcas: {}, vida: [] };
    if (f.casa === 'alquiler' && !buscaCasa(P, f)) continue; if (f.casa === 'chabola' && P.chabolas[0] + P.chabolas[1] < 1) { if (!buscaCasa(P, f)) continue; f.casa = 'alquiler'; }
    if (id === 'soler') { const p = [...P.red.parcelas.values()].filter((q) => q.z === ZONA.HUERTA && P.red.esMio(q.x, q.y))[0] ?? [...P.red.parcelas.values()].find((q) => q.z === ZONA.HUERTA); f.p = p?.id ?? null; }
    G.familias.push(f); cuenta(P, f, id === 'soler' ? `Una vecina te mira desde su campo con los brazos cruzados. Se llama ${N(f)}. Estaba aquí antes que tú y piensa estar después.` : `Llegan ${losDe(f)}. ${F.de}`); break;
  }
  for (const f of G.familias) {
    const p = casaDe(P, f);
    if (f.p && f.casa !== 'fuera' && (!p || !p.n || (p.z !== ZONA.VIVIENDA && f.casa !== 'barraca') || (f.casa === 'barraca' && p.z !== ZONA.HUERTA))) { // le han tirado la casa
      const era = f.casa; f.marcas.tirada = P.anyo(); f.casa = 'alquiler'; if (!buscaCasa(P, f)) { f.casa = 'chabola'; f.p = null; } if (era === 'barraca') f.curro = 'obra'; mueve(f, era === 'propia' ? -10 : 0, -34); P.efecto({ vecinos: -1.5 });
      cuenta(P, f, `Han tirado la ${era === 'barraca' ? 'barraca' : 'casa'} de ${N(f)}. Se ha quedado mirando desde la otra acera hasta que se ha ido la máquina. No lo va a olvidar, y te lo ha dicho.`); continue;
    }
    if (p && !f.p) f.p = null;
    const cobra = f.curro === 'paro' ? 0.35 : f.curro === 'tierra' ? P.precios.hortaliza / P.base.hortaliza : f.curro === 'tienda' ? 1.05 : 1, r = (V.entra[f.nivel] * cobra) / Math.max(0.01, V.gasto[f.nivel] - (f.casa === 'chabola' || f.casa === 'barraca' ? V.gasto[f.nivel] * 0.2 : 0));
    f.ahorro = limitar(f.ahorro + limitar((r - 1) * 5, -4, 2.2) - f.ahorro * 0.022, 0, 100); // lo que se tiene también se gasta
    const meta = 46 + (f.ahorro - 40) * 0.3 + (p?.q !== undefined && f.casa !== 'barraca' ? (p.q - 50) * 0.5 : 0) - (f.casa === 'chabola' ? 20 : 0) - (f.curro === 'paro' ? 16 : 0) + (f.casa === 'propia' ? 8 : 0) - (f.marcas.tirada && P.anyo() - f.marcas.tirada < 12 ? 10 : 0);
    f.animo = limitar(f.animo + (meta - f.animo) * 0.06, 0, 100); if (p?.esc) f.marcas.escuela = 1;
    const h = hijo(f); if (h && P.anyo() >= h[1] + 25) { relevo(P, f); return; }
  }
  if (P.luna() < G.ultima + 3 || !G.familias.length) return;
  const c = []; for (const f of G.familias) for (const h of HITOS) if (!(h.una ? f.hechos.includes(h.id) : h.id !== 'estampa' && h.id !== 'ampliar' && f.hechos.slice(-9).includes(h.id)) && (f.casa !== 'fuera' || h.id === 'vuelve') && h.si(P, f)) c.push([h.peso * (P.luna() - (f.toca ?? -20) > 5 ? 1 : 0.3), f, h]);
  let k = P.azar() * c.reduce((s, [w]) => s + w, 0); const e = c.find(([w]) => (k -= w) <= 0); if (!e || P.azar() > 0.5) return;
  const [, f, h] = e, t = h.hace(P, f); if (t) { f.hechos.push(h.id); f.toca = P.luna(); cuenta(P, f, t); }
}

/** Lo que una respuesta le hace a una familia: { ahorro, animo, marca }. */
export function aFamilia(P, [id, e]) { const f = P.gente.familias.find((x) => x.id === id); if (!f) return; mueve(f, e.ahorro ?? 0, e.animo ?? 0); if (e.marca) f.marcas[e.marca] = P.anyo(); if (e.casa && f.casa !== 'barraca') { f.casa = e.casa; if (e.casa !== 'chabola') buscaCasa(P, f); } if (e.curro) f.curro = e.curro; }

// ---- cartas: a veces una familia te pide algo a ti, y años después se acuerda ----
const fam = (P, id) => P.gente.familias.find((f) => f.id === id), x = (P, n) => Math.round((n * (1 + P.pob / 12000)) / 10) * 10;
export const CARTAS = [
  { id: 'c_beca', de: 'hacienda', tipo: 'inventado', peso: 3, titulo: 'Una carta con buena letra', cuando: (P) => ['cano', 'monzo', 'quispe'].some((k) => { const f = fam(P, k); return f && f.nivel < 2 && !f.marcas.beca && hijo(f) && P.anyo() - hijo(f)[1] > 11 && P.anyo() - hijo(f)[1] < 24; }) && P.memoria.c_beca?.[0] !== 1, con: (P) => { const f = ['cano', 'monzo', 'quispe'].map((k) => fam(P, k)).find((q) => q && q.nivel < 2 && !q.marcas.beca && hijo(q) && P.anyo() - hijo(q)[1] > 11) ?? fam(P, 'cano') ?? P.gente.familias[0]; return { texto: `«Señor Cuñat: soy la maestra de ${hijo(f)?.[0] ?? N(f)}, de ${losDe(f)}. Es la cabeza más despierta que he tenido, y en septiembre la ponen a cargar cajas. Usted verá.»`, op: [{ t: `Pagarle los estudios (${x(P, 60)})`, e: { dinero: -x(P, 60), vecinos: 3, familia: [f.id, { marca: 'beca', animo: 22 }] } }, { t: `Becas para todos los que valgan (${x(P, 420)})`, e: { dinero: -x(P, 420), vecinos: 9, familia: [f.id, { marca: 'beca', animo: 18 }], mod: ['Becas', 60, { calidad: 1.5 }] } }, { t: 'No contestar', e: { familia: [f.id, { animo: -14, marca: 'silencio' }] } }] }; } },
  { id: 'c_campo', de: 'campo', tipo: 'inventado', peso: 3, titulo: 'Un señor con prisa', cuando: (P) => fam(P, 'soler')?.curro === 'tierra' && P.pob > 1800, con: (P) => { const f = fam(P, 'soler') ?? P.gente.familias[0]; return { texto: `Un constructor quiere el campo de ${N(f)}. Ella no vende. Él te pide que se lo expropies y deja caer un sobre, sin querer, encima de tu carpeta.`, op: [{ t: 'El campo no se toca', e: { huerta: 7, empresa: -4, familia: ['soler', { animo: 24, marca: 'salvada' }] } }, { t: `Comprárselo bien pagado (${x(P, 280)})`, e: { dinero: -x(P, 280), empresa: 4, huerta: -3, familia: ['soler', { ahorro: 55, animo: -10, curro: 'tienda', marca: 'tierra' }] } }, { t: 'Expropiar y quedarte el sobre (+500)', e: { dinero: 500, corrupcion: 14, huerta: -9, empresa: 7, familia: ['soler', { animo: -50, curro: 'obra', casa: 'alquiler', marca: 'tirada' }] } }] }; } },
  { id: 'c_super', de: 'hacienda', tipo: 'inventado', peso: 2.5, titulo: 'Un letrero muy grande', cuando: (P) => fam(P, 'ferrer')?.curro === 'tienda' && P.anyo() >= 1970, con: (P) => { const f = fam(P, 'ferrer') ?? P.gente.familias[0]; return { texto: `Abre un supermercado enfrente de la tienda de ${N(f)}. Tiene aire acondicionado y carritos. ${N(f)} tiene libreta de fiados y mala cara.`, op: [{ t: 'Horarios que protejan a las tiendas', e: { comercio: 7, empresa: -5, familia: ['ferrer', { animo: 18, marca: 'horario' }], mod: ['Horario protegido', 36, { ventas: 0.98 }] } }, { t: `Ayudas para renovarse (${x(P, 240)})`, e: { dinero: -x(P, 240), comercio: 6, familia: ['ferrer', { ahorro: 22, animo: 14 }] } }, { t: 'Que gane el mejor', e: { comercio: -6, empresa: 5, familia: ['ferrer', { ahorro: -25, animo: -18 }], mod: ['Supermercados', 36, { ventas: 1.04 }] } }] }; } },
  { id: 'c_preso', de: 'orden', tipo: 'inventado', peso: 3.5, titulo: 'Falta uno en la fábrica', cuando: (P) => fam(P, 'monzo') && P.regimen() === 'tecnocracia' && P.lucha.malestar > 30 && P.anyo() >= 1966, con: (P) => { const f = fam(P, 'monzo') ?? P.gente.familias[0]; return { texto: `Se llevaron a ${N(f)} de madrugada. Repartía octavillas. En la sedera han parado diez minutos, en silencio, y se ha oído en toda la ciudad.`, op: [{ t: 'Llamar y que lo suelten hoy', e: { madrid: -9, vecinos: 8, malestar: -7, familia: ['monzo', { animo: 30, marca: 'libre' }] } }, { t: 'Pagarle el abogado sin decirlo', e: { dinero: -x(P, 40), malestar: -2, familia: ['monzo', { animo: 8 }] } }, { t: 'No es asunto tuyo', e: { madrid: 5, malestar: 9, vecinos: -6, familia: ['monzo', { animo: -35, marca: 'preso' }] } }] }; } },
  { id: 'c_libro', de: 'orden', tipo: 'inventado', peso: 3, titulo: 'Un libro que habla de ti', cuando: (P) => fam(P, 'vidal') && P.anyo() >= 1978, con: (P) => { const T = P.gente.familias, mal = T.filter((f) => f.marcas.tirada || f.marcas.preso || f.marcas.silencio).length, bien = T.filter((f) => f.marcas.beca || f.marcas.libre || f.marcas.salvada).length; return { texto: `${N(fam(P, 'vidal') ?? T[0])} publica «La ciudad del cuñado». ${mal > bien ? `Hay un capítulo entero sobre las casas que tiraste y las cartas que no contestaste.` : bien ? 'Cuenta a quién ayudaste cuando nadie miraba. También cuenta lo del futbolín.' : 'Sales en cuatro páginas. En tres estás comiendo.'}`, op: [{ t: mal > bien ? 'Ir a la presentación y aguantar' : 'Ir a la presentación', e: mal > bien ? { vecinos: 5, influencia: -6, familia: ['vidal', { animo: 12 }] } : { vecinos: 7, influencia: 8, familia: ['vidal', { animo: 15 }] } }, { t: `Regalarlo en todas las escuelas (${x(P, 90)})`, e: { dinero: -x(P, 90), vecinos: mal > bien ? 8 : 5 } }, { t: 'Comprar la edición entera y guardarla', e: { dinero: -x(P, 160), vecinos: -7, corrupcion: 5, familia: ['vidal', { animo: -20 }] } }] }; } },
  { id: 'c_papeles', de: 'orden', tipo: 'inventado', peso: 3, titulo: 'La cola empieza a las cinco', cuando: (P) => !!fam(P, 'quispe') && !fam(P, 'quispe').marcas.papeles, con: (P) => { const f = fam(P, 'quispe') ?? P.gente.familias[0]; return { texto: `${N(f)} lleva tres años cuidando a una abuela que no es suya y no tiene papeles. En la oficina le piden un papel que solo dan si tienes papeles.`, op: [{ t: `Oficina propia y sin colas (${x(P, 200)})`, e: { dinero: -x(P, 200), vecinos: 5, familia: ['quispe', { animo: 28, ahorro: 12, marca: 'papeles' }], mod: ['Papeles al día', 48, { demandaV: 6, recaudacion: 1.02 }] } }, { t: 'Es cosa de Madrid', e: { madrid: 3, vecinos: -2, familia: ['quispe', { animo: -14 }] } }] }; } },
];

// ---- ecos: lo que decidiste vuelve. memoria[suceso] = [opción, año, luna] ----
const hace = (P, id, op, n) => P.memoria[id] && P.memoria[id][0] === op && P.anyo() - P.memoria[id][1] >= n;
export const ECOS = [
  { id: 'e_sobre', de: 'orden', tipo: 'inventado', peso: 6, titulo: 'El sobre, otra vez', cuando: (P) => hace(P, 'sobre', 0, 8), con: (P) => ({ texto: `Una caja de zapatos en un trastero. Dentro, una lista con nombres y cantidades. La tuya es de ${P.memoria.sobre?.[1] ?? 1966} y está subrayada.`, op: [{ t: `Devolverlo con intereses, en público (${x(P, 900)})`, e: { dinero: -x(P, 900), vecinos: 3, corrupcion: -20, influencia: -5 } }, { t: 'Pagar por la caja de zapatos', e: { dinero: -x(P, 500), corrupcion: 15 } }, { t: '«Eran otros tiempos»', e: { vecinos: -12, comercio: -4, influencia: -10 } }] }) },
  { id: 'e_denuncia', de: 'orden', tipo: 'inventado', peso: 5, titulo: 'Alguien se acuerda', cuando: (P) => hace(P, 'sobre', 2, 7), con: (P) => ({ texto: `Un funcionario jubilado cuenta en la radio que en ${P.memoria.sobre?.[1]} denunciaste un soborno cuando no lo hacía nadie. No te lo creías ni tú.`, op: [{ t: 'Dar las gracias y seguir', e: { vecinos: 8, influencia: 12 } }] }) },
  { id: 'e_tia', de: 'familia', tipo: 'inventado', peso: 5, titulo: 'El despacho de tu primo segundo', cuando: (P) => hace(P, 'colocar', 0, 6), con: (P) => ({ texto: `El que colocaste en ${P.memoria.colocar?.[1]} ha colocado a otros nueve. Hay un despacho con cama.`, op: [{ t: 'Echarlos a todos', e: { corrupcion: -12, influencia: -8, vecinos: 5 } }, { t: 'Hacer como que no', e: { corrupcion: 10, mod: ['Los primos', 48, { gasto: x(P, 12) }] } }] }) },
  { id: 'e_casas', de: 'orden', tipo: 'inventado', peso: 6, titulo: 'El barrio que derribaste', cuando: (P) => hace(P, 'chabolas', 2, 8), con: (P) => ({ texto: `Los niños que viste salir de las casas de lata en ${P.memoria.chabolas?.[1]} tienen ahora trabajo, micrófono y buena memoria. Quieren una placa y que vayas.`, op: [{ t: 'Ir, callar y escuchar', e: { vecinos: 7, malestar: -6, influencia: -4 } }, { t: `Placa y viviendas para quien quede (${x(P, 700)})`, e: { dinero: -x(P, 700), vecinos: 13, malestar: -10 } }, { t: 'No remover el pasado', e: { vecinos: -9, malestar: 8 } }] }) },
  { id: 'e_realojo', de: 'orden', tipo: 'inventado', peso: 5, titulo: 'Una comida con doscientas sillas', cuando: (P) => hace(P, 'chabolas', 1, 8) || hace(P, 'chabolas', 0, 8), con: (P) => ({ texto: `Los que vivían en las casas de lata en ${P.memoria.chabolas?.[1]} te invitan a comer. Son doscientos, hay siete arroces y cada uno es el auténtico.`, op: [{ t: 'Probarlos todos', e: { vecinos: 9, malestar: -7 } }, { t: 'Decir cuál es el mejor', e: { vecinos: 4, influencia: 10, malestar: 3 } }] }) },
  { id: 'e_expropia', de: 'campo', tipo: 'inventado', peso: 5, titulo: 'Una sentencia con polvo', cuando: (P) => hace(P, 'expropiar', 1, 7), con: (P) => ({ texto: `Un juzgado da la razón a los llauradors a los que pagaste una miseria en ${P.memoria.expropiar?.[1]}. Con los intereses, sale carísimo.`, op: [{ t: `Pagar (${x(P, 1300)})`, e: { dinero: -x(P, 1300), huerta: 10 } }, { t: 'Recurrir hasta que se cansen', e: { huerta: -13, corrupcion: 6 } }] }) },
  { id: 'e_humo', de: 'orden', tipo: 'inventado', peso: 5, titulo: 'La tos de la calle de las fábricas', cuando: (P) => hace(P, 'humo', 1, 9), con: (P) => ({ texto: `Una médica ha contado los enfermos del pulmón calle por calle. El mapa coincide con las chimeneas a las que no pusiste norma en ${P.memoria.humo?.[1]}.`, op: [{ t: `Tratamientos y filtros (${x(P, 900)})`, e: { dinero: -x(P, 900), vecinos: 9, empresa: -5, mod: ['Filtros', 60, { calidad: 1.5 }] } }, { t: 'Pedir otro estudio', e: { vecinos: -8, malestar: 6 } }] }) },
  { id: 'e_periodico', de: 'orden', tipo: 'inventado', peso: 5, titulo: 'Sale el número que cerraste', cuando: (P) => hace(P, 'escandalo', 2, 6), con: (P) => ({ texto: `El periódico que cerraste en ${P.memoria.escandalo?.[1]} vuelve a la calle. En portada, la página que no dejaste salir. Han guardado las planchas todo este tiempo.`, op: [{ t: 'Leerla en voz alta en la plaza', e: { vecinos: 6, influencia: -8, corrupcion: -8 } }, { t: 'Decir que no te acuerdas', e: { vecinos: -9 } }] }) },
  { id: 'e_droga', de: 'orden', tipo: 'inventado', peso: 5, titulo: 'La sala de espera', cuando: (P) => hace(P, 'droga', 0, 7), con: (P) => ({ texto: `El centro que abriste en ${P.memoria.droga?.[1]} cumple años. En la pared hay fotos de gente que hoy lleva a sus hijos a la escuela.`, op: [{ t: 'Ampliarlo', e: { dinero: -x(P, 300), vecinos: 8, crimen: -8 } }, { t: 'Felicitarlos', e: { vecinos: 5 } }] }) },
  { id: 'e_droga2', de: 'orden', tipo: 'inventado', peso: 5, titulo: 'Los que faltan en la foto', cuando: (P) => hace(P, 'droga', 2, 6), con: (P) => ({ texto: `Cena de antiguos alumnos de ${P.memoria.droga?.[1]}. De treinta y cuatro faltan nueve. Una madre te pregunta, muy tranquila, si sigues pensando que no había ningún problema.`, op: [{ t: 'Pedir perdón y abrir un centro', e: { dinero: -x(P, 700), vecinos: 6, crimen: -9 } }, { t: 'No saber qué decir', e: { vecinos: -8, influencia: -5 } }] }) },
  { id: 'e_ladrillo', de: 'hacienda', tipo: 'inventado', peso: 6, titulo: 'Esqueletos de hormigón', cuando: (P) => hace(P, 'ladrillo', 0, 6), con: (P) => ({ texto: `Quedan torres a medias de lo que recalificaste en ${P.memoria.ladrillo?.[1]}. Tienen ascensor, pero no escalera.`, op: [{ t: `Terminarlas como vivienda pública (${x(P, 1600)})`, e: { dinero: -x(P, 1600), vecinos: 12, mod: ['Pisos rescatados', 60, { demandaV: 8, calidad: 1 }] } }, { t: 'Venderlas a un fondo', e: { dinero: x(P, 700), vecinos: -10, malestar: 6 } }] }) },
];
