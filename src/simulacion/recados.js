// Recados: un vecino pide algo pequeño en un sitio concreto. De uno en uno, sin parar la partida, y se cumplen jugando. Todos inventados.
// Son sobre todo para los primeros años, cuando la ciudad es pequeña y la historia todavía va despacio.
import { mesesCarbon } from './carbon.js';
import { comenta } from './familias.js';
import { TIPOS, ZONA } from './red.js';

export const nuevosRecados = () => ({ act: null, prox: 0, vistos: [], hechos: 0, huellas: {} });

/** Suerte propia, para no cambiar la de lo demás. */
const azar = (P) => { const n = (P.recados.tiro = (P.recados.tiro ?? 0) + 1), s = Math.sin(P.semilla * 12.9898 + n * 78.233) * 43758.5453; return s - Math.floor(s); };
const l = (P) => [...P.red.parcelas.values()], viva = (p) => p.n && !p.dano && !p.obra;
const uno = (P, L) => L[Math.floor(azar(P) * L.length)], casas = (P) => l(P).filter((p) => p.z === ZONA.VIVIENDA && viva(p));
const cerca = (P, a, r, f) => l(P).filter((p) => viva(p) && f(p) && Math.hypot(p.x - a.x, p.y - a.y) < r).length;
/** Una casa a la que le falta algo alrededor. */
const sin = (P, r, f) => { const L = casas(P).filter((p) => !cerca(P, p, r, f)); return uno(P, L); };
const cuenta = (P, z) => l(P).filter((p) => p.z === z && viva(p) && P.red.esMio(p.x, p.y)).length;
const es = (...k) => (p) => k.includes(p.sv);
const si = (v) => [v ? 1 : 0, 1];

/** sitio: dónde es (null si ahora no viene a cuento). va: cuánto lleva y cuánto pide. huella: lo que se queda en la calle al cumplirlo. */
export const RECADOS = {
  balon: { icono: 'arbol', quien: 'Los críos de la acequia', titulo: 'Un balón en la acequia', plazo: 7, sitio: (P) => P.abierto('parque') && sin(P, 230, es('parque')),
    texto: () => 'Ya han perdido tres balones y casi un primo. Piden un sitio para jugar que no tenga corriente.', pide: 'Pon un jardín de barrio a menos de 230 m', va: (P, a) => si(cerca(P, a, 230, es('parque'))),
    gracias: 'Los críos ya tienen jardín. Han puesto dos piedras de portería y un impuesto para entrar.', huella: 'papelera', e: { vecinos: 3, sociedad: 4 } },
  maestro: { icono: 'birrete', quien: 'Don Emilio, maestro', titulo: 'Se busca pared para pizarra', plazo: 8, sitio: (P) => P.abierto('escuela') && sin(P, 340, es('escuela')),
    texto: () => 'Don Emilio da clase en un corral. Las gallinas van ya por la tabla del cuatro. Los niños, por la del dos.', pide: 'Pon una escuela a menos de 340 m', va: (P, a) => si(cerca(P, a, 340, es('escuela'))),
    gracias: 'Don Emilio ya tiene pizarra. Una gallina ha pedido el traslado de expediente.', huella: 'gallina', e: { vecinos: 4, sociedad: 4 } },
  horchata: { icono: 'mercado', quien: 'Amparo, la de la horchata', titulo: 'Horchata sin silla', plazo: 7, sitio: (P) => P.abierto('zona2') && sin(P, 170, (p) => p.z === ZONA.COMERCIO),
    texto: () => 'Amparo hace la mejor horchata de la Zona y la vende por una ventana. La clientela ya duerme en la cola.', pide: 'Que abran dos comercios a menos de 200 m', va: (P, a) => [cerca(P, a, 200, (p) => p.z === ZONA.COMERCIO), 2],
    gracias: 'Amparo ha sacado mesas. La primera la ha reservado para ti, y la cuenta también.', huella: 'terraza', e: { comercio: 3, vecinos: 2 } },
  ciega: { icono: 'calle', quien: 'Vicent, repartidor', titulo: 'La calle que no va a ninguna parte', plazo: 7,
    sitio: (P) => { const n = uno(P, [...P.red.nodos.values()].filter((o) => !o.nivel && o.tramos.length === 1 && P.red.esMio(o.x, o.y) && (() => { const t = P.red.tramos.get(o.tramos[0]); return t.tipo && t.largo > 50 && l(P).filter((p) => p.t === t.id && p.n).length > 1; })())); return n && { x: n.x, y: n.y, n: n.id }; },
    texto: () => 'Vicent entra marcha adelante y sale marcha atrás desde hace meses. Dice que su cuello ya no mira a la izquierda.', pide: 'Une el final de la calle con otra', va: (P, a) => si((P.red.nodos.get(a.n)?.tramos.length ?? 2) > 1),
    gracias: 'Vicent ha dado la vuelta a la manzana cuatro veces seguidas. Solo por gusto.', e: { vecinos: 3, comercio: 2 } },
  barro: { icono: 'camion', quien: 'El tío Quelo, llaurador', titulo: 'El carro sigue ahí', plazo: 7,
    sitio: (P) => { const t = uno(P, [...P.red.tramos.values()].filter((q) => { if (q.tipo || q.puente || q.alto || q.largo > 170 || q.largo < 25) return false; const A = P.red.nodos.get(q.a), B = P.red.nodos.get(q.b); return P.red.esMio(A.x, A.y) && P.red.esMio(B.x, B.y) && l(P).some((p) => p.t === q.id && p.z === ZONA.HUERTA) && A.tramos.concat(B.tramos).some((k) => P.red.tramos.get(k).tipo); })); if (!t) return null; const A = P.red.nodos.get(t.a), B = P.red.nodos.get(t.b); return { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 }; },
    texto: () => 'Se le hundió el carro en el camino en noviembre. Ha plantado lechugas encima para que no se pierda del todo.', pide: 'Cambia ese camino de tierra por una calle', va: (P, a) => si([...P.red.tramos.values()].some((t) => t.tipo && !t.alto && P.red.proyectar(t, a.x, a.y).d < TIPOS[t.tipo].medio + 3)),
    gracias: 'Han sacado el carro del tío Quelo. Debajo había otro carro.', e: { huerta: 6 } },
  naranjos: { icono: 'naranja', quien: 'Las hermanas Ferri', titulo: 'Naranjos sin padres', plazo: 7, sitio: (P) => uno(P, l(P).filter((p) => p.z === ZONA.HUERTA && p.n && P.red.esMio(p.x, p.y))), foto: (P) => cuenta(P, ZONA.HUERTA),
    texto: () => 'Han heredado cuatrocientos naranjos pequeños y ningún campo. Los tienen en el pasillo. Huele muy bien y no se puede pasar.', pide: 'Pinta seis parcelas de huerta más', va: (P, a) => [cuenta(P, ZONA.HUERTA) - a.foto, 6],
    gracias: 'Los naranjos ya tienen campo. Las hermanas Ferri han vuelto a ver el fondo del pasillo.', e: { huerta: 6 } },
  primos: { icono: 'casas', quien: 'Rafael, de Jaén', titulo: 'Vienen los primos', plazo: 7, sitio: (P) => uno(P, casas(P)), foto: (P) => P.pob,
    texto: () => 'Rafael escribió a casa: «Aquí hay trabajo». Se le olvidó decir para cuántos. Llega el primer autobús.', pide: 'Que la Zona gane 90 vecinos', va: (P, a) => [Math.max(0, P.pob - a.foto), 90],
    gracias: 'Los primos de Rafael ya tienen casa. Ahora escriben ellos.', huella: 'maceta', e: { vecinos: 3, sociedad: 3 } },
  manos: { icono: 'maletin', quien: 'Los de la esquina', titulo: 'Doce hombres mirando una zanja', plazo: 7, sitio: (P) => P.abierto('zona3') && uno(P, casas(P)), foto: (P) => cuenta(P, ZONA.TALLER),
    texto: () => 'Hay una zanja y doce hombres sin trabajo que la miran. Opinan muy bien. Convendría que alguien les pagara por algo.', pide: 'Que abran dos fábricas más', va: (P, a) => [cuenta(P, ZONA.TALLER) - a.foto, 2],
    gracias: 'Once de los doce ya trabajan. El otro se ha quedado con la zanja en propiedad.', e: { empresa: 4, vecinos: 2 } },
  bombilla: { icono: 'luz', quien: 'Remedios, modista', titulo: 'La bombilla se lo piensa', plazo: 7, sitio: (P) => P.suministro.luz.da < P.suministro.luz.pide * 1.35 && uno(P, casas(P)),
    texto: () => 'Cada vez que alguien enchufa una plancha, Remedios cose a oscuras. Ya ha entregado un traje con tres mangas.', pide: 'Que sobre luz: un 40 % más de la que se gasta', va: (P) => [Math.round((P.suministro.luz.da / Math.max(1, P.suministro.luz.pide) - 1) * 100), 40], unidad: '%',
    gracias: 'Remedios vuelve a coser con luz. El de las tres mangas ha encargado otro igual.', e: { vecinos: 3, comercio: 2 } },
  botijo: { icono: 'agua', quien: 'La señora Consuelo', titulo: 'Un botijo para veinte', plazo: 7, sitio: (P) => P.suministro.agua.da < P.suministro.agua.pide * 1.35 && uno(P, casas(P)),
    texto: () => 'El grifo gotea los días pares. La señora Consuelo ha organizado turnos de botijo y ya nadie se atreve a discutirle.', pide: 'Que sobre agua: un 40 % más de la que se gasta', va: (P) => [Math.round((P.suministro.agua.da / Math.max(1, P.suministro.agua.pide) - 1) * 100), 40], unidad: '%',
    gracias: 'Hay agua todos los días. La señora Consuelo sigue organizando turnos: dice que por si acaso.', huella: 'fuente', e: { vecinos: 4 } },
  carbon: { icono: 'luz', quien: 'El fogonero', titulo: 'El invierno viene el martes', plazo: 5, sitio: (P) => P.luna() % 12 > 6 && P.luna() % 12 < 11 && P.carbon.quema > 1 && mesesCarbon(P) < 4.5 && l(P).find((p) => p.sv === 'caseta' && p.n),
    texto: () => 'El fogonero ha visto a las hormigas guardar carbón. No sabe si es buena señal, pero ha pedido más carretilla.', pide: 'Guarda carbón para cinco meses: se elige en Luz', va: (P) => [Math.min(99, Math.floor(mesesCarbon(P))), 5], unidad: ' meses',
    gracias: 'La carbonera está llena. El fogonero duerme encima, por si las hormigas.', e: { vecinos: 3, empresa: 2 } },
  ahorro: { icono: 'dinero', quien: 'Tu cuñado', titulo: 'Un colchón con dinero dentro', plazo: 8, sitio: (P) => P.dinero > 150 && P.dinero < 4000 && { x: P.red.mapa.casco[0], y: P.red.mapa.casco[1] }, foto: (P) => Math.round(Math.max(700, P.dinero * 1.6) / 50) * 50,
    texto: () => 'Tu cuñado ha abierto la caja y se ha oído eco. Pide que se guarde algo antes de que venga alguien de Madrid a oírlo.', pide: 'Junta dinero en la caja', va: (P, a) => [Math.max(0, Math.round(P.dinero)), a.foto], dinero: 1,
    gracias: 'La caja ya no hace eco. Tu cuñado se la enseña a las visitas.', e: { madrid: 3, influencia: 4 } },
  medico: { icono: 'corazon', quien: 'Pilar, comadrona', titulo: 'Partos en bicicleta', plazo: 8, sitio: (P) => P.abierto('socorro') && sin(P, 380, es('socorro', 'ambulatorio', 'hospital')),
    texto: () => 'Pilar llega a todos los partos en bicicleta. En el último llegó antes el niño, y le abrió la puerta.', pide: 'Pon una casa de socorro o un ambulatorio a menos de 380 m', va: (P, a) => si(cerca(P, a, 380, es('socorro', 'ambulatorio', 'hospital'))),
    gracias: 'Pilar ya tiene camilla, estufa y un cartel. La bicicleta se jubila con honores.', huella: 'papelera', e: { vecinos: 5 } },
  cunas: { icono: 'gente', quien: 'Las obreras de la sedera', titulo: 'Once cunas entre telares', plazo: 8, sitio: (P) => P.abierto('guarderia') && sin(P, 340, es('guarderia')),
    texto: () => 'Trabajan con el crío al lado. Uno ya sabe cambiar una bobina. Tiene catorce meses y opina sobre el jornal.', pide: 'Pon una guardería a menos de 340 m', va: (P, a) => si(cerca(P, a, 340, es('guarderia'))),
    gracias: 'Once cunas estrenan guardería. El de la bobina ha preguntado por el convenio.', e: { vecinos: 5, malestar: -3 } },
  cruce: { icono: 'trafico', quien: 'El guardia Bonet', titulo: 'El cruce de los ofendidos', plazo: 7,
    sitio: (P) => { const F = (n) => n.tramos.reduce((s, k) => s + P.red.tramos.get(k).flujo.reduce((a, b) => a + b, 0), 0), n = P.abierto('semaforo') && [...P.red.nodos.values()].filter((o) => !o.nivel && !o.c && o.tramos.filter((k) => P.red.tramos.get(k).tipo).length > 2 && P.red.esMio(o.x, o.y)).sort((a, b) => F(b) - F(a))[0]; return n && { x: n.x, y: n.y, n: n.id }; },
    texto: () => 'Todos tienen preferencia y nadie tiene prisa por reconocerlo. Ayer hubo dos coches parados cuarenta minutos cediéndose el paso con rencor.', pide: 'Pon un semáforo o una rotonda en ese cruce', va: (P, a) => si(P.red.nodos.get(a.n)?.c ?? 1),
    gracias: 'El cruce ya tiene quien mande. El guardia Bonet le ha cogido cariño al semáforo: nunca le contesta.', e: { vecinos: 3 } },
  cine: { icono: 'cine', quien: 'Paco el del proyector', titulo: 'Cine a la fresca', plazo: 9, sitio: (P) => P.luna() % 12 > 3 && P.luna() % 12 < 8 && P.pob > 150 && uno(P, l(P).filter((p) => !p.z && !p.n && !p.f && !p.obra && P.red.esMio(p.x, p.y) && P.red.tramos.get(p.t)?.tipo && cerca(P, p, 90, (q) => q.z === ZONA.VIVIENDA))), foto: (P) => P.luna(),
    texto: () => 'Tiene un proyector, una sábana y una película sin el último rollo. Solo le falta un solar vacío donde colgarlo todo.', pide: 'No construyas en ese solar durante tres meses', va: (P, a) => [P.luna() - a.foto, 3], unidad: ' meses', roto: (P, a) => { const p = P.red.parcelas.get(a.p); return !p || p.z || p.n || p.obra; }, malo: 'Has construido encima del cine de verano. Paco proyecta ahora sobre un señor muy alto.', mientras: 'pantalla',
    gracias: 'Acaba el cine de verano. Como falta el último rollo, cada calle cree que ganó uno distinto.', huella: 'petanca', e: { vecinos: 5, sociedad: 6 } },
  orquesta: { icono: 'abanico', quien: 'La comisión de la calle', titulo: 'La orquesta ya ha cobrado', plazo: 7, sitio: (P) => P.abierto('fiestas') && !P.pegaVerbena() && uno(P, casas(P)), foto: (P) => P.ultimaVerbena,
    texto: () => 'Contrataron una orquesta sin preguntar si había fiesta. Son nueve músicos, están en el portal y uno toca el bombo por no aburrirse.', pide: 'Monta una verbena, en Política, Fiestas', va: (P, a) => si(P.ultimaVerbena !== a.foto),
    gracias: 'Hubo verbena. El del bombo se queda a vivir. Los vecinos del segundo, no.', huella: 'banda', e: { vecinos: 4, sociedad: 4 } },
};

const HITOS = { 4: ['Te deben un favor', 'En el bar ya no te cobran el café. Tampoco te lo sirven, pero es un detalle.'], 8: ['Te deben varios', 'Han puesto tu nombre a un bocadillo. Es de tortilla y lleva demasiadas cosas.'], 13: ['Te deben una calle', 'Los vecinos han hecho una lista con todo lo que has arreglado. Por detrás hay otra, más larga.'] };

/** El recado de ahora, listo para enseñarlo. */
export function recado(P) {
  const a = P.recados.act; if (!a) return null; const R = RECADOS[a.id], [van, piden] = R.va(P, a);
  return { ...R, ...a, texto: R.texto(P, a), van: Math.max(0, Math.min(van, piden)), piden, queda: Math.max(0, R.plazo - (P.luna() - a.desde)) };
}

function cerrar(P, texto, sitio, e = {}) {
  const S = P.recados; S.act = null; S.prox = P.luna() + (P.luna() < 30 ? 1 + Math.floor(azar(P) * 2) : 5 + Math.floor(azar(P) * 6));
  P.efecto(e); comenta(P, texto, sitio); S.cambio = (S.cambio ?? 0) + 1;
}

export function dejarRecado(P) { const a = P.recados.act; if (a) cerrar(P, `${RECADOS[a.id].quien}: «Pues nada, ya preguntaremos a otro».`, a); }

/** Cada semana: mira si está hecho, si se ha pasado el plazo o si toca que venga alguien. */
export function mirarRecados(P) {
  const S = P.recados, a = S.act;
  if (a) {
    const R = RECADOS[a.id], [van, piden] = R.va(P, a);
    if (R.roto?.(P, a)) return cerrar(P, R.malo, a, { vecinos: -2 });
    if (van >= piden) {
      S.hechos++; if (R.huella && a.p && P.red.parcelas.has(a.p)) S.huellas[a.p] = R.huella;
      const paga = Math.round((60 + Math.min(P.pob, 6000) * 0.05) / 10) * 10; cerrar(P, R.gracias, a, { ...R.e, dinero: paga }); S.fin = { id: a.id, luna: P.luna(), paga };
      const h = HITOS[S.hechos]; if (h) { P.mods.push({ nombre: h[0], meses: 36, m: { calidad: 1 } }); P.noticia?.(h[0], h[1]); }
      return;
    }
    if (P.luna() - a.desde >= R.plazo) cerrar(P, `${R.quien} ya no espera. «${R.titulo}» queda en la lista de cosas que se iban a hacer.`, a, { vecinos: -1 });
    return;
  }
  if (P.suceso || P.semana % 4 !== 2 || P.luna() < S.prox || P.pob < 45 || (P.pob > 12000 && P.luna() > 30)) return;
  const quedan = Object.keys(RECADOS).filter((k) => !S.vistos.includes(k)); while (quedan.length) {
    const id = quedan.splice(Math.floor(azar(P) * quedan.length), 1)[0], R = RECADOS[id], q = R.sitio(P); if (!q) continue;
    const n = { id, desde: P.luna(), x: Math.round(q.x), y: Math.round(q.y), ...(q.n && q.tramos === undefined && q.z === undefined ? { n: q.n } : {}), ...(q.z !== undefined ? { p: q.id } : {}), ...(R.foto ? { foto: R.foto(P) } : {}) };
    const [van, piden] = R.va(P, n); if (van >= piden) continue; // ya está hecho sin pedirlo
    S.act = n; S.vistos.push(id); S.cambio = (S.cambio ?? 0) + 1; return;
  }
  S.prox = P.luna() + 1;
}
