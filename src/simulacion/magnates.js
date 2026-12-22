// Empresarios inventados que abren cadenas en tu ciudad, crecen, escriben cartas, amenazan con irse y se tienen envidia.
import { ZONA } from './red.js';
import { noticia } from './prensa.js';

const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
/** marcas: el nombre de la cadena cambia con los años. pob: vecinos que pide para venir. */
export const MAGNATES = {
  super: { persona: 'Juanjo Rovell', quien: 'hijo de carnicero', color: '#3d7a4c', desde: 1969, pob: 2600, vende: 'comida', marcas: [[1969, 'Ultramarinos Rovell'], [1979, 'Superrovell'], [1997, 'Rovell y Punto']], lema: 'Barato hoy y mañana ya veremos.', abre: 'Vende tomates con una sonrisa y pide lo mismo a sus cajeras.' },
  banco: { persona: 'Amparo Cebolla', quien: 'directora de caja', color: '#bd6f2c', desde: 1967, pob: 3200, vende: 'dinero', marcas: [[1967, 'Caja de Ahorros Cebolla'], [1988, 'Cebolla Banca'], [2009, 'Cebolla']], lema: 'Le regalamos una vajilla. La pagará usted.', abre: 'Abre a las ocho y cierra cuando llega alguien.' },
  moda: { persona: 'Nati Boluda', quien: 'modista', color: '#6f4a60', desde: 1970, pob: 3800, vende: 'ropa', marcas: [[1970, 'Confecciones Boluda'], [1984, 'Boluda Moda'], [2002, 'bld.']], lema: 'Le queda perfecto. No respire.', abre: 'Empezó arreglando pantalones de boda y nunca ha dicho que no a una talla.' },
  electro: { persona: 'Paco Zanón', quien: 'técnico de radios', color: '#35608c', desde: 1968, pob: 4500, vende: 'aparatos', marcas: [[1968, 'Radio Zanón'], [1981, 'Electro Zanón'], [2000, 'Zanón Digital']], lema: 'A plazos cómodos para nosotros.', abre: 'Si no lo sabe arreglar, te vende uno nuevo.' },
  burger: { persona: 'Kiko Tormo', quien: 'camarero con ideas', color: '#a63f33', desde: 1976, pob: 6500, vende: 'bocadillos', marcas: [[1976, 'Bar Tormo'], [1985, 'Tormo Burger'], [2006, 'Tormo Gourmet']], lema: 'El almuerzo de siempre, ahora con caja.', abre: 'Ha puesto el esmorzaret entre dos panes redondos. En su pueblo no le hablan.' },
  reparto: { persona: 'Laura Quilis', quien: 'ingeniera', color: '#d8b01f', desde: 2012, pob: 9000, vende: 'recados', marcas: [[2012, 'Recados Quilis'], [2018, 'Quilis']], lema: 'En diez minutos. Quince si llueve.', abre: 'No tiene tiendas: tiene bicicletas, prisa y muchos autónomos.' },
};
export const marca = (P, k) => MAGNATES[k].marcas.filter(([a]) => a <= P.anyo()).at(-1)?.[1] ?? MAGNATES[k].marcas[0][1];
export const abiertos = (P, k) => { const m = P.magnates[k]; return m && m.ido === undefined ? m.l.length : 0; };
/** Qué cadena ocupa un local, si la hay. */
export const cadenaDe = (P, id) => Object.keys(P.magnates).find((k) => P.magnates[k].ido === undefined && P.magnates[k].l.includes(id));
export const humorDe = (h) => (h > 65 ? 'Contento contigo' : h > 45 ? 'Tranquilo' : h > 28 ? 'Molesto' : 'Con las maletas hechas');

const tiendas = (P) => [...P.red.parcelas.values()].filter((p) => p.z === ZONA.COMERCIO && p.n && !p.dano);
const PIDE = {
  rebaja: { si: (P) => P.impuestos.comercio > 5, pide: 'que bajes dos puntos el impuesto a los comercios', logra: 'una rebaja del impuesto a los comercios', t: 'Bajar el impuesto', hace: (P) => { P.impuestos.comercio = Math.max(2, P.impuestos.comercio - 2); }, e: { vecinos: -2, comercio: 5 } },
  dinero: { si: () => true, pide: 'una ayuda para abrir dos locales más', logra: 'dinero para abrir más locales', t: 'Dar la ayuda', hace: (P, k) => { crece(P, k); crece(P, k); }, paga: 1, e: { vecinos: -4 } },
  suelo: { si: (P) => P.cuenta.campos > 6, pide: 'suelo de huerta para un almacén, sin preguntas', logra: 'suelo de huerta para un almacén', t: 'Darle el suelo', hace: () => {}, e: { huerta: -9, corrupcion: 5, mod: ['Almacén nuevo', 18, { empleo: 1.08, camiones: 1.05 }] } },
  salario: { si: (P) => P.leyes.salario > 0, pide: 'que bajes el salario mínimo, «por el bien de todos»', logra: 'un salario mínimo más bajo', t: 'Bajar el salario mínimo', hace: (P) => { P.leyes.salario--; }, e: { vecinos: -7, empresa: 7, malestar: 9 } },
  rival: { si: (P, k) => Object.keys(P.magnates).some((q) => q !== k && abiertos(P, q) > 1), pide: 'que no des más licencias a la competencia', logra: 'cerrarle la puerta a la competencia', t: 'Cerrar la puerta al otro', hace: (P, k) => { const r = rival(P, k); if (r) { anima(P, r, -30); P.magnates[r].veto = P.luna() + 36; noticia(P, `Sin licencias para ${marca(P, r)}`, `${MAGNATES[r].persona} pregunta quién ha comido con quién.`, 'empresa', 5); } }, e: { corrupcion: 9, comercio: -5 } },
};
const rival = (P, k) => Object.keys(P.magnates).filter((q) => q !== k && abiertos(P, q)).sort((a, b) => abiertos(P, b) - abiertos(P, a))[0];
const anima = (P, k, v) => { P.magnates[k].humor = limitar(P.magnates[k].humor + v, 0, 100); };
const ayuda = (P) => Math.round(Math.max(250, P.pob * 0.05 * P.productividad()) / 10) * 10;

function crece(P, k) {
  const M = P.magnates[k], mias = new Set(Object.values(P.magnates).flatMap((m) => m.l)), l = tiendas(P).filter((p) => !mias.has(p.id)); if (l.length < 3) return false;
  const bajas = l.filter((p) => p.n < 3), q = bajas.length > 2 ? bajas : l, p = q[Math.floor(P.azar() * q.length)]; M.l.push(p.id); P.cambiadas.add(p.id);
  const n = M.l.length; if ([3, 8, 15, 30].includes(n)) noticia(P, n === 3 ? `${marca(P, k)} ya no es una tienda, son tres` : `${marca(P, k)} abre su local número ${n}`, n < 10 ? MAGNATES[k].abre : `Ya emplea a media calle. La otra media compra allí. Los tenderos pequeños piden ayuda.`, 'empresa', n > 7 ? 6 : 4);
  if (n >= 8) P.grupos.comercio = limitar(P.grupos.comercio - 0.8, 0, 100); return true;
}
function irse(P, k, porque) {
  const M = P.magnates[k], n = M.l.length; for (const id of M.l) if (P.red.parcelas.has(id)) P.cambiadas.add(id);
  M.ido = P.luna(); M.l = []; const f = Math.min(0.12, 0.02 + n * 0.006);
  P.mods.push({ nombre: `Se fue ${marca(P, k)}`, meses: 10, m: { ventas: 1 - f, empleo: 1 - f / 2 } }); P.efecto({ vecinos: -3, comercio: 2 });
  noticia(P, `${marca(P, k)} se va de la Zona`, `${MAGNATES[k].persona} cierra ${n === 1 ? 'su local' : `sus ${n} locales`} y ${porque}. En la puerta queda un cartel: «Nos trasladamos».`, 'empresa', 9);
  P.diario.unshift({ mes: P.mes(), titulo: `${marca(P, k)} se va a otra ciudad`, tipo: 'inventado' });
}

/** Una vez al mes: quién llega, quién crece y quién se cansa. */
export function cerrarMagnates(P) {
  const G = P.magnates, l = tiendas(P), clima = 52 + (9 - P.impuestos.comercio) * 4 + limitar(P.demanda.comercio, -50, 50) * 0.16 - P.leyes.salario * 4 - P.trafico.atasco * 45 - Math.max(0, P.orden.crimen - 30) * 0.4 + [0, 10, 18][P.leyes.empresas ?? 0] - [0, 5, 10][P.leyes.tienda ?? 0];
  for (const k of Object.keys(G)) {
    const M = G[k]; if (M.ido !== undefined) { if (P.luna() - M.ido > 120) delete G[k]; continue; }
    M.l = M.l.filter((id) => { const p = P.red.parcelas.get(id); return p && p.z === ZONA.COMERCIO && p.n; }); anima(P, k, (clima - M.humor) * 0.07);
    if (M.humor < 14 && P.luna() - M.desde > 18 && P.azar() < 0.2) { irse(P, k, 'se lleva las cajas a Alicante'); continue; }
    const tope = Math.max(1, Math.floor(l.length * 0.12)); if (!M.l.length) crece(P, k);
    else if (M.l.length < tope && M.humor > 38 && !(M.veto > P.luna()) && P.demanda.comercio > -45 && P.azar() < 0.09 + M.humor / 900) crece(P, k);
    if (marca(P, k) !== M.marca) { if (M.marca) noticia(P, `${M.marca} ahora se llama ${marca(P, k)}`, 'Han cambiado el rótulo, los uniformes y el precio del pan. El pan es el mismo.', 'empresa', 4); M.marca = marca(P, k); for (const id of M.l) P.cambiadas.add(id); }
  }
  if (P.luna() - P.ultimoMagnate < 9 || l.length < 6 || P.azar() > 0.16) return;
  const k = Object.keys(MAGNATES).find((q) => !G[q] && P.anyo() >= MAGNATES[q].desde && P.pob >= MAGNATES[q].pob); if (!k) return;
  G[k] = { desde: P.luna(), humor: 55, l: [], marca: marca(P, k) }; P.ultimoMagnate = P.luna(); if (!crece(P, k)) { delete G[k]; return; }
  noticia(P, `${MAGNATES[k].persona} abre «${marca(P, k)}»`, MAGNATES[k].abre, 'empresa', 6); P.diario.unshift({ mes: P.mes(), titulo: `Abre ${marca(P, k)}`, tipo: 'inventado' });
}

/** De vez en cuando uno te escribe. Devuelve true si ha llegado carta. */
export function cartaMagnate(P) {
  const l = Object.keys(P.magnates).filter((k) => abiertos(P, k) > 1 && P.luna() - (P.magnates[k].escribio ?? P.magnates[k].desde) > 22); if (!l.length || P.luna() - (P.vistos.magnate ?? -99) < 11 || P.azar() > 0.2) return false;
  const k = l[Math.floor(P.azar() * l.length)], q = Object.keys(PIDE).filter((x) => PIDE[x].si(P, k) && x !== P.magnates[k].pidio); P.magnates[k].escribio = P.luna(); P.magnates[k].pidio = q[Math.floor(P.azar() * q.length)];
  P.carta = { k, que: P.magnates[k].pidio }; P.lanzar({ id: 'magnate', titulo: `Carta de ${MAGNATES[k].persona}`, tipo: 'inventado' }); return true;
}

export const CARTA_MAGNATE = { id: 'magnate', de: 'hacienda', tipo: 'inventado', titulo: 'Carta de un empresario', con: (P) => {
  const { k, que } = P.carta ?? { k: 'super', que: 'dinero' }, M = MAGNATES[k], D = PIDE[que], n = abiertos(P, k), c = ayuda(P), r = rival(P, k), enfado = P.magnates[k]?.humor ?? 50, x = (a, e) => ({ magnate: [a, k, que], ...e });
  return { titulo: `Carta de ${M.persona}`, carta: true, texto: `«Señor alcalde: ${marca(P, k)} tiene aquí ${n} locales y mucho cariño a esta tierra. Le pido ${D.pide}. ${enfado < 40 ? 'En Alicante ya me lo han ofrecido, con café.' : 'Si no puede ser, miraré otras ciudades. Sin rencor.'} Un abrazo, ${M.persona}, ${M.quien}.»`, op: [
    { t: D.t, e: x('si', { ...D.e, ...(D.paga ? { dinero: -c } : {}) }), ojo: D.paga && r ? `${MAGNATES[r].persona} pedirá lo mismo` : 'se queda contento' },
    { t: 'Invitarlo a comer y no prometer nada', e: x('comida', { influencia: -14, corrupcion: 2 }), ojo: 'gana tiempo' },
    { t: 'Decir que no', e: x('no', { vecinos: 2 }), ojo: enfado < 45 ? 'puede que se vaya' : 'se enfada' },
    ...(P.leyes.prensa ? [{ t: 'Publicar la carta en el periódico', e: x('publica', { vecinos: 6, comercio: -3 }), ojo: enfado < 60 ? 'puede que se vaya' : 'se enfada mucho' }] : [])] };
} };

export function responderMagnate(P, [a, k, que]) {
  const M = P.magnates[k], D = PIDE[que], quien = MAGNATES[k].persona, n = marca(P, k); if (!M || M.ido !== undefined) return;
  if (a === 'si') {
    D.hace(P, k); anima(P, k, 26); noticia(P, que === 'dinero' ? `Dinero público para ${n}` : `El alcalde cede ante ${n}`, `${quien} consigue ${D.logra}. En el Ayuntamiento lo llaman diálogo.`, 'politica', 7);
    if (que === 'dinero' || que === 'suelo') { const otros = Object.keys(P.magnates).filter((q) => q !== k && abiertos(P, q)); for (const q of otros) anima(P, q, -13); if (otros.length) { const q = otros[P.luna() % otros.length]; noticia(P, `${MAGNATES[q].persona}: «Yo también tengo sentimientos»`, `La competencia de ${n} exige la misma ayuda. O más, por el disgusto.`, 'empresa', 6); } }
    return;
  }
  anima(P, k, { comida: 4, no: -20, publica: -34 }[a]);
  if (a === 'comida') return noticia(P, `Comida larga entre el alcalde y ${quien}`, 'Duró cuatro horas. Los dos dicen que ganó el otro. Pagó la Zona.', 'politica', 4);
  if (a === 'publica') noticia(P, `«Señor alcalde: le pido…»`, `Este periódico publica la carta de ${quien} entera, con faltas. Los vecinos la recortan y la pegan en los escaparates de ${n}.`, 'politica', 8);
  else noticia(P, `El alcalde le dice que no a ${quien}`, `Pedía ${D.logra}. En ${n} hoy no han puesto música.`, 'politica', 6);
  if (M.humor < 42 && P.azar() < (42 - M.humor) / 45 + 0.15) irse(P, k, 'dice que en Alicante saben escuchar');
}
