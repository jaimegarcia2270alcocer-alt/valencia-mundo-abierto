// El pleno: cómo se saca adelante una norma (se propone, se discute, se negocia y se vota) y los grupos que empujan para cambiar las que no les gustan.
// Los dirigentes, las actas y los números son inventados. Las leyes reales que llegan de Madrid están en leyes.js, con su fecha y su fuente.
import { GRUPOS, LEYES, MAYORIA } from './politica.js';
import { suerte } from './reparto.js';
import { noticia } from './prensa.js';

const lim = (v, a, b) => Math.max(a, Math.min(b, v)), suma = (l) => l.reduce((s, m) => s + m.v, 0);
export const nuevasCortes = () => ({ curso: null, decretos: [], vetos: {}, empuja: null, ultimo: 0, recibido: -99, actas: [] });

// ---- quién habla por cada grupo ----
/** hablar, ceder: cuánto valen tus gestos con esa persona. empuja: lo deprisa que mueve a los suyos. */
export const CARACTER = {
  dura: { nombre: 'No afloja', texto: 'Cuesta convencer, y mueve deprisa a los suyos.', hablar: 0.6, ceder: 0.9, empuja: 1.35 },
  pactista: { nombre: 'Prefiere pactar', texto: 'Sentarse a hablar vale más que pagar.', hablar: 1.5, ceder: 1, empuja: 0.8 },
  vendible: { nombre: 'Tiene un precio', texto: 'Ceder vale más, pero deja mala fama.', hablar: 0.9, ceder: 1.5, empuja: 1, sobre: 3 },
};
const GENTE = {
  vecinos: [['Amàlia Roca', 'Cose, organiza y no levanta la voz. Cuando la levanta, baja la bolsa.'], ['Julián Ortega', 'Tornero. Lee los estatutos en el baño y los cita de memoria.'], ['Empar Bosch', 'Conoce a todo el mundo por el nombre y por lo que debe.'], ['Rafa Cuenca', 'Habla poco. Lo poco que dice sale al día siguiente en una pared.']],
  comercio: [['Vicent Peiró', 'Ferretero. Tiene un tornillo para cada problema y una factura para cada tornillo.'], ['Dolores Sanz', 'Ultramarinos finos. Saluda según lo que compres.'], ['Hipòlit Marco', 'Vende paraguas. Votaría a favor de la lluvia.'], ['Asunción Giner', 'Tres zapaterías y ninguna paciencia.']],
  huerta: [['Batiste Alfonso', 'Riega a las cinco de la mañana y opina a las seis.'], ['Carmeta Rubio', 'Lleva las cuentas de la acequia desde 1941 y no le falta ni un cubo.'], ['Pasqual Ferrandis', 'Se trae a las reuniones un melón y lo parte cuando se aburre.'], ['Quica Llorca', 'Fue a Madrid una vez. Dice que no hay nada plantado.']],
  empresa: [['Ignacio Valldaura', 'Consejero de seis empresas. No sabe qué fabrican dos.'], ['Matilde Oriol', 'Heredó un telar y montó veinte. Duerme la siesta de pie.'], ['Federico Almenar', 'Constructor. Ve un campo y calcula plantas.'], ['Octavio Quiles', 'Dice «sinergia» desde antes de que existiera.']],
};
/** Cada dieciséis años, más o menos, cambia la persona. Nadie es eterno, aunque alguno lo intente. */
export function dirigente(P, g) {
  const l = GENTE[g], n = Math.floor((P.anyo() - 1958 + suerte(P, `turno-${g}`) * 8) / 16), i = (Math.floor(suerte(P, `dirige-${g}`) * l.length) + n) % l.length, c = Object.keys(CARACTER)[Math.floor(suerte(P, `genio-${g}-${n}`) * 3)];
  return { ...CARACTER[c], nombre: l[i][0], dice: l[i][1], caracter: c, titulo: CARACTER[c].nombre, pinta: CARACTER[c].texto };
}

// ---- cuántos te apoyan, sumando a sumando ----
const DE = { vecinos: ['vecinos'], comercio: ['comercio', 'empresa'], huerta: ['huerta'] };
const ceja = (P, g, v) => lim(v * 0.07 + ((P.grupos[g] ?? 50) - 50) * 0.004, -0.5, 0.5);
const trato = (T, g) => T?.tratos?.[g] ?? 0;
/** De dónde sale cada voto. Con Parlamento son escaños de 99; con Madrid mandando, papeles firmados de 100. */
export function apoyos(P, k, nivel, T = null) {
  const g = P.gustos(k, nivel), l = [];
  if (P.regimen() === 'democracia') {
    const e = P.parlamento.escanos, socio = P.rumbo.socio?.k; l.push({ nombre: 'Tu partido', v: e.tuyo });
    for (const [p, de] of Object.entries(DE)) {
      if (!e[p]) continue; const quiere = de.reduce((s, q) => s + 0.38 + ceja(P, q, g[q]) + trato(T, q), 0) / de.length;
      l.push({ nombre: { vecinos: 'Esquerra dels Barris', comercio: 'Cercle Mercantil', huerta: 'Unió Llauradora' }[p] + (socio === p ? ', tu socio' : ''), v: Math.round(e[p] * (socio === p ? 1 : lim(quiere, 0, 1))), de: e[p], g: p });
    }
  } else {
    const m = (LEYES[k].madrid?.[nivel] ?? 0) - (LEYES[k].madrid?.[P.leyes[k]] ?? 0), peso = P.regimen() === 'tecnocracia' ? 1 : 0.35;
    l.push({ nombre: 'Tu firma', v: 30 }, { nombre: 'El humor de Madrid', v: Math.round((P.madrid - 30) * 0.45 * peso + (1 - peso) * 9), ir: 'gobierno' });
    if (m) l.push({ nombre: m > 0 ? 'En Madrid les gusta' : 'En Madrid no les gusta', v: Math.round(m * 1.9 * peso) });
    for (const q in GRUPOS) l.push({ nombre: GRUPOS[q].nombre, g: q, v: Math.round(P.rumbo.pesos[q] * (18 + (P.grupos[q] - 50) * 0.35 + g[q] * 4.5 + trato(T, q) * 62)) });
  }
  if (T?.sube) l.push({ nombre: 'Lo que ha pasado en el pleno', v: T.sube });
  return l;
}
export const votos = (P, k, nivel, T = null) => lim(Math.round(suma(apoyos(P, k, nivel, T))), 0, P.regimen() === 'democracia' ? 99 : 100);

// ---- el trámite ----
export const REPOSO = 12, GESTOS = {
  hablar: { nombre: 'Sentarse a hablar', vale: 0.2, politica: 6, texto: 'Café, dos horas y ninguna conclusión. Funciona.' },
  ceder: { nombre: 'Darles algo', vale: 0.36, politica: 2, texto: 'Un dinero cada mes durante un año. Lo llaman «compensación».' },
};
export const meses = (P, k, nivel) => 2 + Math.abs(nivel - P.leyes[k]);
export const precioPropuesta = (P, k, nivel) => Math.max(3, Math.round(4 * Math.abs(nivel - P.leyes[k])));
export const precioCeder = (P) => Math.max(8, Math.round((P.pob * P.productividad() * 0.007) / 2) * 2);
/** Por qué no se puede llevar al pleno, o nada si se puede. */
export function pegaPropuesta(P, k, nivel) {
  const C = P.cortes, v = C.vetos[k];
  return P.atadas() ? P.atadas() : nivel === P.leyes[k] ? 'En vigor' : LEYES[k].ayuda ? 'Las ayudas van con el presupuesto' : C.curso ? 'El pleno ya está con otra norma' : v !== undefined && P.luna() - v < REPOSO ? `Acaban de decir que no: espera ${REPOSO - (P.luna() - v)} meses` : P.influencia < precioPropuesta(P, k, nivel) ? 'Te faltan puntos de política' : '';
}
export function proponer(P, k, nivel) {
  if (pegaPropuesta(P, k, nivel)) return false;
  P.gastar('politica', precioPropuesta(P, k, nivel));
  P.cortes.curso = { k, nivel, lleva: 0, dura: meses(P, k, nivel), sube: 0, tratos: {}, hechos: {}, actas: [] };
  return true;
}
export function pegaGesto(P, g, como) {
  const T = P.cortes.curso, G = GESTOS[como];
  return !T ? 'No hay nada en el pleno' : T.hechos[g] ? 'Ya has hablado con ellos' : P.influencia < G.politica ? 'Te faltan puntos de política' : '';
}
export function gesto(P, g, como) {
  if (!GRUPOS[g] || !GESTOS[como] || pegaGesto(P, g, como)) return false;
  const T = P.cortes.curso, D = dirigente(P, g); P.gastar('politica', GESTOS[como].politica);
  T.tratos[g] = (T.tratos[g] ?? 0) + GESTOS[como].vale * D[como]; T.hechos[g] = como;
  if (como === 'ceder') { P.efecto({ [g]: 2, mod: [`Compensación: ${GRUPOS[g].nombre}`, 12, { gasto: precioCeder(P) }] }); if (D.sobre) P.corrupcion = lim(P.corrupcion + D.sobre, 0, 100); }
  return true;
}
/** Retirarla a tiempo cuesta la cara, no la norma: se puede volver a presentar antes. */
export function retirar(P) { const T = P.cortes.curso; if (!T) return false; P.cortes.vetos[T.k] = P.luna() - REPOSO + 4; P.cortes.curso = null; return true; }

// t: lo que se apunta en el acta. v: votos que mueve.
const ACTAS = [
  ['Un señor se ha quedado dormido y ha votado que sí con el codo.', 2], ['Han pedido un informe. El informe pide otro informe.', -2], ['La sesión se alarga hasta la hora de comer y de pronto todos están de acuerdo.', 3],
  ['Alguien ha leído la norma entera en voz alta. Ha sido contraproducente.', -3], ['Se ha discutido cuarenta minutos sobre una coma. Ha ganado la coma.', -1], ['Un discurso muy bueno. Nadie sabe a favor de qué.', 1],
  ['El café del pleno era de verdad. Se ha notado en el ambiente.', 2], ['Se ha ido la luz. Se ha seguido discutiendo y ha mejorado el tono.', 1], ['Una enmienda de tres páginas pide cambiar «podrá» por «podría».', -2],
  ['Una vecina ha pedido la palabra desde el público y ha convencido a cuatro.', 3], ['El acta de ayer no coincide con ayer.', -1], ['Dos que no se hablaban desde 1958 han votado juntos sin querer.', 2],
];
/** Gobernar a golpe de decreto es rápido y se paga: los que están en contra no lo perdonan, y cada uno seguido escuece más. */
export const enfadoDecreto = (P) => 2 + P.cortes.decretos.filter((m) => P.luna() - m < 24).length;
export function trasDecreto(P, g) {
  const n = enfadoDecreto(P); for (const q in g) if (g[q] < 0) P.grupos[q] = lim(P.grupos[q] - n, 0, 100);
  P.cortes.decretos = [...P.cortes.decretos.filter((m) => P.luna() - m < 24), P.luna()];
}

function resolver(P, T) {
  const C = P.cortes, L = LEYES[T.k], v = votos(P, T.k, T.nivel, T), de = P.regimen() === 'democracia' ? 99 : 100, g = P.gustos(T.k, T.nivel), antes = P.leyes[T.k], si = v >= MAYORIA, que = `${L.nombre}: ${L.niveles[T.nivel].toLowerCase()}`;
  C.curso = null; C.actas.unshift({ mes: P.mes(), k: T.k, nivel: T.nivel, v, de, si }); C.actas.length = Math.min(C.actas.length, 12);
  for (const q in g) if (g[q]) P.grupos[q] = lim(P.grupos[q] + Math.sign(g[q]) * (si ? 2 : -2), 0, 100);
  if (si) { P.leyes[T.k] = T.nivel; P.contarLey(T.k, antes, T.nivel); } else { C.vetos[T.k] = P.luna(); noticia(P, `El pleno dice que no a «${L.niveles[T.nivel].toLowerCase()}»`, `${v} votos de ${MAYORIA} que hacían falta. El cuñado dice que en realidad ha ganado, pero por dentro.`, 'politica', 5, `veto-${T.k}`, 6); }
  P.diario.unshift({ mes: P.mes(), titulo: si ? `Aprobada, ${que}` : `Rechazada, ${que}`, tipo: 'inventado' }); P.nota = si ? `Aprobada con ${v} de ${de}. ${que}.` : `Rechazada: ${v} de ${de}, y hacían falta ${MAYORIA}. ${que}.`;
}

// ---- grupos que empujan ----
const GOLPE = {
  vecinos: { nombre: 'Manifestación', texto: 'Llenan la calle, y una parte se queda enfadada.', e: { malestar: 10, vecinos: -3 } },
  comercio: { nombre: 'Persiana bajada', texto: 'Cierran las tiendas a mediodía durante dos meses.', e: { comercio: -3, mod: ['Persiana bajada', 2, { ventas: 0.86 }] } },
  huerta: { nombre: 'Tractorada', texto: 'Tractores en fila por el centro, a la velocidad de un tractor.', e: { huerta: -3, mod: ['Tractorada', 2, { coches: 1.18, cosecha: 0.93 }] } },
  empresa: { nombre: 'Maletín a Suiza', texto: 'Dejan de invertir medio año. El dinero viaja mejor que las personas.', e: { empresa: -3, mod: ['Inversión parada', 6, { demandaT: -14 }] } },
};
export const golpe = (g) => GOLPE[g];
/** La norma que más le duele a cada grupo, con lo que ganaría al cambiarla. De sueldos, alquileres y sindicatos ya se ocupan los sindicatos. */
const SUYAS = { vecinos: ['prensa', 'calle', 'lengua', 'industria', 'reparto'], comercio: [], huerta: ['lengua', 'salario'], empresa: ['industria', 'salario', 'reparto', 'alquiler', 'sindicatos'] };
const AYUDAS = { comercio: ['tienda'], huerta: ['campo'], empresa: ['empresas'], vecinos: ['pensiones'] };
export function queja(P, g) {
  let mejor = null;
  for (const k of [...SUYAS[g], ...AYUDAS[g]]) for (const d of [-1, 1]) { const n = P.leyes[k] + d, L = LEYES[k]; if (!L.niveles[n] || !L[g]) continue; const v = L[g][n] - L[g][P.leyes[k]]; if (v > 2 && (!mejor || v > mejor.v)) mejor = { k, nivel: n, v }; }
  return mejor;
}
const vaya = (E, P) => { const a = LEYES[E.k][E.g]; return a[P.leyes[E.k]] >= a[E.nivel]; };
/** Cuánto crece cada mes su empuje. */
export const ritmo = (P, E) => lim(P.rumbo.pesos[E.g] * 12 + (55 - P.grupos[E.g]) * 0.16, 1, 9) * dirigente(P, E.g).empuja;
export const falta = (P, E) => Math.max(1, Math.ceil((100 - E.fuerza) / ritmo(P, E)));
export const RECIBIR = { politica: 5, baja: 24, espera: 4 };
export const pegaRecibir = (P) => (!P.cortes.empuja ? 'Nadie pide audiencia' : P.luna() - P.cortes.recibido < RECIBIR.espera ? 'Les has recibido hace nada' : P.influencia < RECIBIR.politica ? 'Te faltan puntos de política' : '');
export function recibir(P) { if (pegaRecibir(P)) return false; const E = P.cortes.empuja; P.gastar('politica', RECIBIR.politica); P.cortes.recibido = P.luna(); E.fuerza = Math.max(0, E.fuerza - RECIBIR.baja); return true; }

function empujar(P) {
  const C = P.cortes, E = C.empuja;
  if (!E) {
    if (!P.capitulos.includes('grupos') || P.luna() - C.ultimo < 14 || P.atadas()) return;
    let mejor = null; for (const g in GRUPOS) { if (P.grupos[g] > 60) continue; const q = queja(P, g); if (!q) continue; const v = q.v * P.rumbo.pesos[g] * (1 + (60 - P.grupos[g]) / 30); if (!mejor || v > mejor.p) mejor = { g, ...q, p: v }; }
    if (mejor) { C.empuja = { g: mejor.g, k: mejor.k, nivel: mejor.nivel, fuerza: 18 }; const D = dirigente(P, mejor.g), L = LEYES[mejor.k]; noticia(P, `${GRUPOS[mejor.g].nombre}: «${L.niveles[mejor.nivel]}, y pronto»`, `${D.nombre} ha puesto una mesa, una lista y una jarra de agua. ${D.dice}`, 'politica', 6, `empuja-${mejor.g}`, 6); }
    return;
  }
  if (vaya(E, P)) { C.empuja = null; C.ultimo = P.luna(); P.efecto({ [E.g]: 7, influencia: 3 }); P.nota = `${GRUPOS[E.g].nombre} ya tienen lo que pedían. ${dirigente(P, E.g).nombre} te ha dado la mano, y tú has contado los dedos.`; return; }
  E.fuerza += ritmo(P, E) * (C.curso && C.curso.k === E.k && (LEYES[E.k][E.g][C.curso.nivel] - LEYES[E.k][E.g][P.leyes[E.k]]) > 0 ? 0 : 1); // si ya está en el pleno, esperan
  if (E.fuerza >= 100) { const G = GOLPE[E.g]; C.empuja = null; C.ultimo = P.luna(); P.efecto(G.e); noticia(P, `${G.nombre}: no les han hecho caso`, `Pedían «${LEYES[E.k].niveles[E.nivel].toLowerCase()}». ${G.texto}`, 'politica', 8); P.diario.unshift({ mes: P.mes(), titulo: `${G.nombre}: ${GRUPOS[E.g].nombre.toLowerCase()}`, tipo: 'inventado' }); P.nota = `${G.nombre}. ${G.texto} Pedían «${LEYES[E.k].niveles[E.nivel].toLowerCase()}».`; }
}

/** Cada mes: el pleno avanza y los grupos también. */
export function cerrarCortes(P) {
  const C = P.cortes, T = C.curso;
  if (T && P.atadas()) C.curso = null;
  else if (T) {
    if (P.leyes[T.k] === T.nivel) C.curso = null;
    else { T.lleva++; const a = ACTAS[Math.floor(suerte(P, `acta-${P.luna()}-${T.k}`) * ACTAS.length)]; if (!T.actas.includes(a[0])) { T.sube += a[1]; T.actas.unshift(a[0]); } if (T.lleva >= T.dura) resolver(P, T); }
  }
  empujar(P);
}
