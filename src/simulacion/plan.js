// El Plan: cada cuatro años el jugador apuesta por una o dos cosas, dice en alto cuánto piensa conseguir y paga cada mes.
// Cuesta según lo que entra y lo que hay guardado, así que también pesa en una ciudad rica. No dibuja nada.
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), suma = (o) => Object.values(o ?? {}).reduce((a, b) => a + b, 0), N = (v, d = 0) => Number(v).toLocaleString('es-ES', { maximumFractionDigits: d, useGrouping: 'always' });
export const DURA = 48;
/** f: cuánto se pide; de: parte de lo que entra; hucha: parte de lo guardado cada mes; p: lo que vale el premio. */
export const TALLAS = [
  { nombre: 'Prudente', f: 1, de: 0.05, hucha: 0.0025, p: 1, texto: 'Se puede cumplir y se puede contar en la cena.' },
  { nombre: 'Serio', f: 1.8, de: 0.1, hucha: 0.006, p: 2, texto: 'Hay que trabajar. Alguien tendrá que leer el informe.' },
  { nombre: 'De los que salen en los libros', f: 3, de: 0.18, hucha: 0.012, p: 4, texto: 'En qué capítulo de los libros, ya se verá.' },
];
const campos = (P) => [...P.red.parcelas.values()].filter((p) => p.z === 4 && p.n).length;
/** mide: cómo va; meta(a, f): adónde hay que llegar desde a; baja: es mejor cuanto menos; ver: cómo se escribe; pagando: ayuda mientras dura; premio: lo que queda para siempre por cada punto. */
export const APUESTAS = {
  techo: { nombre: 'Un techo para cada uno', texto: 'Que nadie tenga que pedir la vez para dormir.', que: 'vecinos', mide: (P) => P.pob, meta: (a, f) => a * (1 + 0.09 * f), ver: (v) => N(v), pagando: { demandaV: 8 }, premio: { demandaV: 2 }, pista: 'Pinta suelo para viviendas y no dejes que falte agua, luz ni trabajo.' },
  barrio: { nombre: 'Barrios donde apetezca bajar a la calle', texto: 'Bancos con sombra. La sombra va en otra partida.', que: 'puntos en el estado de los barrios', mide: (P) => P.calidad, meta: (a, f) => Math.min(94, a + 2.2 * f), ver: (v) => N(v, 1), si: (P) => P.calidad < 90, pagando: { calidad: 1 }, premio: { calidad: 0.6 }, pista: 'Parques, escuelas y médicos cerca, y el humo lejos.' },
  sueldo: { nombre: 'Que el sueldo llegue al día 30', texto: 'Ahora llega al 19, y porque febrero ayuda.', que: '% de familias que no llegan a fin de mes', baja: true, mide: (P) => P.vida.ahogo, meta: (a, f) => Math.max(1, a * (1 - 0.13 * f)), ver: (v) => `${N(v, 1)} %`, si: (P) => P.vida.ahogo > 5, pagando: { compra: 0.98 }, premio: { compra: -0.006 }, pista: 'Alquileres más bajos, compra barata y mejores sueldos.' },
  fuera: { nombre: 'Vender más allá del último pueblo', texto: 'Hay gente en Lieja que no ha probado una naranja. Eso no puede seguir así.', que: 'miles de pesetas vendidas fuera al mes', mide: (P) => P.exporta, meta: (a, f) => a * (1 + 0.11 * f), ver: (v) => N(v), si: (P) => P.exporta > 60, pagando: { demandaT: 6 }, premio: { puerto: 0.02, demandaT: 1.5 }, pista: 'Talleres, huerta y rutas de comercio con sitio libre.' },
  reparto: { nombre: 'Que toque a más', texto: 'La mitad de la Zona tiene dos paraguas. La otra mitad, dos goteras.', que: 'de desigualdad (Gini)', baja: true, mide: (P) => P.vida.gini, meta: (a, f) => Math.max(0.2, a - 0.007 * f), ver: (v) => N(v, 3), si: (P) => P.vida.gini > 0.26, pagando: { protestas: 0.9 }, premio: { protestas: -0.03 }, pista: 'Salario mínimo, ayudas y empleo para quien no tiene estudios.' },
  bus: { nombre: 'Un autobús que venga', texto: 'No se pide que venga vacío. Ni que venga hoy.', que: 'viajes en transporte público', mide: (P) => P.trafico.bus, meta: (a, f) => a * (1 + 0.16 * f) + 30 * f, ver: (v) => N(v), si: (P) => P.trafico.bus > 60, pagando: { bus: 1.06 }, premio: { bus: 0.015 }, pista: 'Más líneas y mejor puestas: donde vive la gente y donde trabaja.' },
  pasear: { nombre: 'La ciudad de los zapatos', texto: 'El coche se quedará en casa, reflexionando.', que: '% de atasco', baja: true, mide: (P) => P.trafico.atasco * 100, meta: (a, f) => Math.max(1, a * (1 - 0.14 * f)), ver: (v) => `${N(v, 1)} %`, si: (P) => P.trafico.atasco > 0.06, pagando: { coches: 0.97 }, premio: { coches: -0.01 }, pista: 'Transporte público, carriles bici y calles que no acaben todas en el mismo cruce.' },
  enchufe: { nombre: 'Luz de sobra', texto: 'Que se pueda poner la lavadora sin avisar al vecino.', que: 'kilovatios propios', mide: (P) => P.suministro.luz.da, meta: (a, f) => a * (1 + 0.12 * f), ver: (v) => N(v), si: (P) => P.suministro.luz.da > 50, pagando: { gastoLuz: 0.98 }, premio: { gastoLuz: -0.008 }, pista: 'Construye o amplía centrales antes de que las necesites.' },
  cerebro: { nombre: 'Gente con bata', texto: 'Se pagará por pensar. Los demás ya lo hacían gratis.', que: 'técnicas nuevas', mide: (P) => P.ciencia.hechas.length, meta: (a, f) => a + Math.round(1 + f), ver: (v) => N(v), si: (P) => !!P.sedes.politecnica && P.ciencia.hechas.length < 44, pagando: { ciencia: 1.06 }, premio: { ciencia: 0.015 }, pista: 'En la Politécnica, ten siempre algo en marcha.' },
  huerta: { nombre: 'Ni un tomate menos', texto: 'La huerta lleva mil años sin plan. Se le va a poner uno.', que: 'campos en la huerta', mide: campos, meta: (a, f) => Math.round(a * (0.96 + 0.05 * f)), ver: (v) => N(v), si: (P) => campos(P) > 24, pagando: { cosecha: 1.05 }, premio: { cosecha: 0.015 }, pista: 'Pinta huerta y no dejes que las casas se la coman.' },
  visitas: { nombre: 'Que vengan, que miren y que paguen', texto: 'Se enseñará lo bonito. Lo otro estará «en obras».', que: 'miles de pesetas de turismo al mes', mide: (P) => P.mod('turismo', 0), meta: (a, f) => a * (1 + 0.1 * f) + 4 * f, ver: (v) => N(v), si: (P) => P.anyo() >= 1968 && P.mod('turismo', 0) > 30, pagando: { ventas: 1.01 }, premio: { ventas: 0.004 }, pista: 'Fiestas, monumentos, playa y formas de llegar.' },
  calma: { nombre: 'Dormir con la ventana abierta', texto: 'Hoy también se puede, pero hay que vaciar antes la habitación.', que: 'puntos de delitos', baja: true, mide: (P) => P.orden.crimen, meta: (a, f) => Math.max(1, a * (1 - 0.14 * f)), ver: (v) => N(v, 1), si: (P) => P.capitulos.includes('orden') && P.orden.crimen > 7, pagando: { sospecha: -1 }, premio: { calidad: 0.4 }, pista: 'Menos paro y menos desigualdad funcionan mejor que más porras. También están las porras.' },
};
const MULT = new Set(['compra', 'puerto', 'protestas', 'bus', 'coches', 'gastoLuz', 'ciencia', 'cosecha', 'ventas']);
export const nuevoPlan = () => ({ n: 0, mano: [], firmadas: [], desde: -99, toca: 0, gasto: 0, m: {}, premios: {}, bien: 0, mal: 0, pide: null, trampas: 0, sin: 0, parado: false, medio: false, acta: null });
export const cuantas = (P) => (P.pob >= 9000 ? 2 : 1);
/** Lo que se paga al mes por una apuesta, tal y como está hoy la caja. */
export const cuota = (P, q) => Math.max(8, suma(P.entradas) * TALLAS[q].de + Math.max(0, P.dinero - 8 * suma(P.gastos)) * TALLAS[q].hucha);
export const metaDe = (P, k, q, a = APUESTAS[k].mide(P)) => APUESTAS[k].meta(a, TALLAS[q].f);
/** De 0 a 1: qué parte del camino se ha hecho. */
export function hecho(P, a) { const d = a.meta - a.foto, v = APUESTAS[a.k].mide(P); return Math.abs(d) < 1e-9 ? 1 : lim((v - a.foto) / d, 0, 1); }
export const quedan = (P) => Math.max(0, P.cuatro.desde + DURA - P.luna());

function reparte(P) { const T = P.cuatro, l = Object.keys(APUESTAS).filter((k) => (APUESTAS[k].si?.(P) ?? true) && !T.mano.includes(k)), mano = []; while (l.length && mano.length < 5) mano.push(l.splice(Math.floor(P.azar() * l.length), 1)[0]); T.mano = mano; }
export function pegaPlan(P, k, q) {
  const T = P.cuatro, A = APUESTAS[k]; if (!A || !TALLAS[q]) return 'Esa apuesta no existe'; if (!T.mano.includes(k)) return 'Esta vez no está sobre la mesa'; if (T.firmadas.some((a) => a.k === k)) return 'Ya firmada';
  if (T.firmadas.length >= cuantas(P)) return cuantas(P) === 1 ? 'Solo una por plan hasta los 9.000 vecinos' : 'Ya hay dos firmadas'; if (T.firmadas.length && P.luna() - T.desde > 6) return 'El plan ya está en marcha';
  return P.dinero < cuota(P, q) * 3 ? 'No hay ni para los tres primeros meses' : '';
}
export function firmar(P, k, q) { const mal = pegaPlan(P, k, +q); if (mal) return mal; const T = P.cuatro, foto = APUESTAS[k].mide(P); if (!T.firmadas.length) { T.desde = P.luna(); T.n++; T.trampas = 0; T.sin = 0; T.medio = T.parado = false; } T.firmadas.push({ k, q: +q, foto, meta: metaDe(P, k, +q, foto), pagado: 0 }); P.efecto({ influencia: 4 + 3 * q }); return ''; }

/** Tirar el plan a la basura: deja de costar y se nota en la calle. */
export function romper(P) { const T = P.cuatro; if (!T.firmadas.length || T.pide) return T.pide ? 'Antes hay que responder a Hacienda' : 'No hay plan que romper'; P.efecto({ vecinos: -5 - 3 * T.firmadas.length, influencia: -12 }); T.mal += T.firmadas.length; T.firmadas = []; T.parado = false; T.toca = P.luna() + 8; T.mano = []; reglas(P); return ''; }

/** Lo que dan los planes cumplidos, para siempre. Repetir siempre lo mismo rinde cada vez menos. */
function reglas(P) {
  const T = P.cuatro, m = {}, pon = (c, v) => { m[c] = MULT.has(c) ? (m[c] ?? 1) * (1 + v) : (m[c] ?? 0) + v; };
  for (const [k, n] of Object.entries(T.premios)) for (const [c, v] of Object.entries(APUESTAS[k]?.premio ?? {})) pon(c, v * 8 * (1 - 0.88 ** n));
  if (!T.parado) for (const { k } of T.firmadas) for (const [c, v] of Object.entries(APUESTAS[k].pagando)) pon(c, MULT.has(c) ? v - 1 : v);
  T.m = m;
}
export function cerrarPlan(P) {
  const T = P.cuatro; T.gasto = 0; if (!P.capitulos.includes('plan')) return;
  if (T.firmadas.length) {
    T.parado = P.dinero < 0; if (T.parado) { if (T.sin++ === 0) P.nota = 'Sin dinero, el Plan se para. Las carpetas siguen abiertas, eso sí.'; } // no se paga ni ayuda, pero el tiempo corre
    else if (!T.pide) for (const a of T.firmadas) { const c = cuota(P, a.q); T.gasto += c; a.pagado += c; }
    const va = P.luna() - T.desde; if (!T.pide && !T.medio && va >= 20 && va < 40) { T.medio = true; T.pide = 'medio'; }
    if (va >= DURA && T.pide !== 'fin') { T.acta = T.firmadas.map((a) => ({ ...a, fue: APUESTAS[a.k].mide(P), h: hecho(P, a) })); T.pide = 'fin'; }
  } else if (!T.pide && !T.mano.length && P.luna() >= T.toca) { reparte(P); if (T.n) P.nota = 'Hay un plan nuevo sobre la mesa.'; }
  reglas(P);
}
/** Respuestas: meta mueve lo prometido; cerrar reparte premios y cuentas. */
export function aPlan(P, e) {
  const T = P.cuatro; if (e.meta) for (const a of T.firmadas) a.meta = a.foto + (a.meta - a.foto) * e.meta; if (e.trampa) T.trampas++;
  if (T.pide === 'fin') {
    let v = 0; for (const a of T.acta ?? []) { const t = TALLAS[a.q]; if (a.h >= 0.999) { T.premios[a.k] = (T.premios[a.k] ?? 0) + t.p; T.bien++; v += 5 + 4 * t.p; } else if (a.h >= 0.6) { T.premios[a.k] = (T.premios[a.k] ?? 0) + t.p * 0.4; v += 1; } else { T.mal++; v -= 3 + 2 * a.q; } }
    P.efecto({ vecinos: lim(v, -14, 18) * (T.trampas ? 0.5 : 1), sociedad: Math.max(0, v) * 1.5 }); T.firmadas = []; T.mano = []; T.toca = P.luna() + 3;
  }
  T.pide = null; reglas(P);
}
export const epoca = (P) => (P.anyo() < 1976 ? 'Plan de Desarrollo' : P.anyo() < 2027 ? 'Plan de la Zona' : 'Plan de lo que venga');
const ordinal = (n) => ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][n - 1] ?? `${n}.º`;
export const titulo = (P, n = P.cuatro.n) => `${ordinal(n)} ${epoca(P)}`;

const nombres = (P) => P.cuatro.firmadas.map((a) => `«${APUESTAS[a.k].nombre}»`).join(' y ') || 'el plan', cara = (P) => Math.round(P.cuatro.firmadas.reduce((s, a) => s + cuota(P, a.q), 0) * 5 / 10) * 10, van = (P) => P.cuatro.firmadas.reduce((s, a) => s + hecho(P, a), 0) / Math.max(1, P.cuatro.firmadas.length);
const medio = (id, de, tit, texto, op, si = () => true) => ({ id, de, tipo: 'inventado', titulo: tit, cuando: (P) => P.cuatro?.pide === 'medio' && si(P), con: (P) => ({ texto: texto(P), op: op(P) }) });
export const AZAR_PLAN = [
  medio('pl_flecha', 'hacienda', 'La flecha va hacia arriba', (P) => `Han traído el gráfico de ${nombres(P)}. La flecha sube muchísimo. Al darle la vuelta al papel, baja lo mismo. Nadie sabe cuál era el lado bueno.`, (P) => [
    { t: `Poner dinero para que suba de verdad (${N(cara(P))})`, e: { dinero: -cara(P), plan: { meta: 0.86 }, vecinos: 3 } }, { t: 'Colgarlo por el lado que sube', e: { plan: { meta: 0.8, trampa: 1 }, corrupcion: 5, influencia: 5 } }, { t: 'Seguir igual y comprar una regla', e: { plan: {}, vecinos: 2 } }]),
  medio('pl_comision', 'hacienda', 'Una comisión para vigilar a la comisión', (P) => `Para seguir de cerca ${nombres(P)} se creó una comisión. Se reúne los jueves. Lleva catorce jueves decidiendo la forma de la mesa, y va ganando «ovalada».`, (P) => [
    { t: 'Disolverla y mandar a la gente a la obra', e: { plan: { meta: 0.9 }, influencia: -8, empresa: 2 } }, { t: `Comprar una mesa redonda y que empiecen (${N(cara(P) * 0.6)})`, e: { dinero: -Math.round(cara(P) * 0.6), plan: { meta: 0.92 } } }, { t: 'Nombrar una segunda, que vigile a la primera', e: { plan: { trampa: 1 }, influencia: 9, vecinos: -4 } }]),
  medio('pl_visita', 'orden', 'Mañana vienen a verlo', (P) => `Un inspector quiere comprobar ${nombres(P)} con sus propios ojos. Va por el ${N(van(P) * 100)} %. Hay una noche para preparar los ojos.`, (P) => [
    { t: 'Enseñarle lo que hay', e: { plan: {}, vecinos: 5, madrid: -4 } }, { t: 'Llevarlo tres veces al mismo sitio por calles distintas', e: { plan: { meta: 0.82, trampa: 1 }, corrupcion: 4, madrid: 6 } }, { t: `Trabajar toda la noche (${N(cara(P) * 0.8)})`, e: { dinero: -Math.round(cara(P) * 0.8), plan: { meta: 0.9 }, malestar: 4 } }]),
  medio('pl_palabra', 'hacienda', 'Lo que quiere decir «cumplir»', (P) => `Un abogado ha releído el plan. Dice que donde pone «conseguir» también se puede entender «haber pensado mucho en». Cobra por palabra y ha usado pocas.`, (P) => [
    { t: 'Quedarse con lo de «pensar mucho»', e: { plan: { meta: 0.72, trampa: 1 }, corrupcion: 7, vecinos: -5 } }, { t: 'Leerlo en voz alta en la plaza, tal cual', e: { plan: {}, vecinos: 7, influencia: -3 } }]),
  medio('pl_adelanto', 'obras', 'Vamos demasiado bien', (P) => `${nombres(P)} va por delante de lo previsto. En Hacienda están preocupados: si se acaba antes, no sabrán qué hacer los martes.`, () => [
    { t: 'Aprovechar y pedir más', e: { plan: { meta: 1.2 }, vecinos: 6, influencia: 8 } }, { t: 'Dar los martes libres', e: { plan: {}, malestar: -8, vecinos: 4 } }, { t: 'No decir nada y sonreír menos', e: { plan: {}, dinero: 300 } }], (P) => van(P) > 0.55),
  { id: 'pl_fin', de: 'hacienda', tipo: 'inventado', cuando: (P) => P.cuatro?.pide === 'fin', titulo: 'El día de las cuentas', con: (P) => {
    const l = P.cuatro.acta ?? [], ok = l.filter((a) => a.h >= 0.999).length, t = P.cuatro.trampas; return { texto: `Acaba el ${titulo(P)}. ${l.map((a) => { const A = APUESTAS[a.k]; return `«${A.nombre}»: se prometió ${A.ver(a.meta)} y se ha llegado a ${A.ver(a.fue)}. ${a.h >= 0.999 ? 'Cumplido.' : a.h >= 0.6 ? 'Casi.' : 'No.'}`; }).join(' ')} ${ok === l.length && l.length ? (t ? 'Alguien pregunta por la regla con la que se midió. La regla no ha podido venir.' : 'En la sala nadie sabe qué cara poner: es la primera vez.') : ok ? 'Se aplaude la mitad buena durante el doble de tiempo.' : 'Se propone aplaudir la sinceridad del informe.'}`, op: ok ? [
      { t: 'Que se entere todo el mundo (y una verbena)', e: { plan: {}, vecinos: 5, influencia: 6, dinero: -200 } }, { t: 'Dar las gracias a quien lo hizo', e: { plan: {}, malestar: -8, empresa: -2 } }, { t: 'Dar las gracias a uno mismo', e: { plan: {}, influencia: 14, vecinos: -5 } }] : [
      { t: 'Reconocerlo', e: { plan: {}, vecinos: 6, influencia: -6 } }, { t: 'Culpar al tiempo', e: { plan: {}, huerta: -3, comercio: 1 } }, { t: 'Decir que el plan era el siguiente', e: { plan: {}, influencia: 6, vecinos: -4, corrupcion: 2 } }] }; } },
];
