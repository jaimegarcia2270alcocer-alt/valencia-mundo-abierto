// El rumbo de la Zona: cómo la ciudad cambia la política, la política cambia la historia y la historia se acuerda de todo.
// Los hechos marcados «real» pasaron de verdad; cómo golpean aquí, los rasgos y los pactos son inventados.
import { GRUPOS, LEYES, MAYORIA, PARTIDOS } from './politica.js';

const lim = (v, a, b) => Math.max(a, Math.min(b, v)), mes = (a, m) => a * 12 + m - 1, suma = (o) => Object.values(o ?? {}).reduce((a, b) => a + b, 0);
const VOTACION = mes(1977, 6), dijo = (P, id) => P.memoria[id]?.[0], cuando = (P, id) => P.memoria[id]?.[1], libertad = (P) => P.leyes.prensa + P.leyes.calle + P.leyes.sindicatos;

export const nuevoRumbo = () => ({ pesos: Object.fromEntries(Object.entries(GRUPOS).map(([k, g]) => [k, g.peso])), rasgos: [], socio: null, seguidas: 0 });

// ---- quién pesa: la ciudad que construyes decide quién manda ----
const NORMAL = { comercio: 0.27, empresa: 0.42, huerta: 0.07 }; // parte del trabajo con la que cada uno pesa lo de siempre
export function pesos(P) {
  const c = P.cuenta, t = c.comercio + c.taller + c.oficina + c.huerta + c.servicio, hay = lim(t / 400, 0, 1), parte = { comercio: c.comercio, empresa: c.taller + c.oficina, huerta: c.huerta }, w = {};
  for (const [k, g] of Object.entries(GRUPOS)) w[k] = g.peso * (k in parte && t ? 1 + (lim(Math.sqrt(parte[k] / t / NORMAL[k]), 0.5, 1.6) - 1) * hay : 1);
  const s = suma(w); for (const k in w) w[k] /= s;
  return w;
}
/** De dónde le viene la fuerza a cada grupo, en una frase. */
export function deDonde(P, k) {
  const c = P.cuenta, N = (v) => Math.round(v).toLocaleString('es', { useGrouping: 'always' });
  return { vecinos: `Son ${N(P.pob)} y votan todos.`, comercio: `${N(c.comercio)} personas trabajan en tiendas.`, huerta: `${N(c.campos)} campos. Menos huerta, menos voz.`, empresa: `${N(c.taller + c.oficina)} empleos en talleres y oficinas.` }[k];
}

/** Lo que cuesta cambiar una norma: más si los que pesan están en contra. */
export function empuje(P, g) { let f = 0, c = 0; for (const [k, v] of Object.entries(g)) if (v > 0) f += P.rumbo.pesos[k]; else if (v < 0) c += P.rumbo.pesos[k]; return { favor: f, contra: c, precio: lim(1 + (c - f) * 0.7, 0.7, 1.4) }; }

// ---- rasgos: lo que tus decisiones dejan en la Zona ----
const suceso = (P, id, op, dura) => dijo(P, id) === op && P.anyo() - cuando(P, id) < dura;
const entra = (P, id, v, sube, baja) => v >= (P.rumbo.rasgos.includes(id) ? baja : sube); // para irse hay que cambiar de verdad
/** si: devuelve por qué lo tienes, o nada. m: lo que cambia. fin: cómo se va. */
export const RASGOS = {
  libros: { nombre: 'Cuentas claras', tono: 'bien', m: { recaudacion: 1.03 }, si: (P) => suceso(P, 'matesa', 0, 25) && P.corrupcion < 30 && `En ${cuando(P, 'matesa')} abriste los libros cuando nadie los abría.`, fin: 'Se pierde si la corrupción pasa de 30.' },
  sobres: { nombre: 'Aquí todo tiene un precio', tono: 'mal', m: { recaudacion: 0.95, demandaT: 3 }, si: (P) => entra(P, 'sobres', P.corrupcion, 35, 24) && `La corrupción está en ${Math.round(P.corrupcion)}. Ya hay tarifa.`, fin: 'Se va si la corrupción baja de 24.' },
  voz: { nombre: 'Se habla en voz alta', tono: 'bien', m: { influencia: 1.06, sociedad: 1.05 }, si: (P) => entra(P, 'voz', libertad(P), 5, 4) && 'Hay prensa, reuniones y sindicatos. También hay gritos, pero con turno de palabra.', fin: 'Se pierde si recortas las libertades.' },
  silencio: { nombre: 'De eso no se habla', tono: 'mal', m: { influencia: 0.94, sociedad: 0.94 }, si: (P) => P.anyo() >= 1966 && libertad(P) === 0 && 'Censura, reuniones prohibidas y un solo sindicato. Te enteras de todo el último.', fin: 'Se va si aflojas cualquiera de las tres normas.' },
  talleres: { nombre: 'Ciudad de talleres', tono: 'mixto', m: { fabrica: 1.04, calidad: -1 }, si: (P) => P.pob > 1500 && entra(P, 'talleres', P.rumbo.pesos.empresa, 0.215, 0.2) && 'Más de media Zona ficha en una fábrica y la sirena manda más que el reloj.', fin: 'Se va si tiendas, servicios y huerta ganan peso.' },
  mostrador: { nombre: 'Ciudad de mostrador', tono: 'bien', m: { ventas: 1.03 }, si: (P) => P.pob > 1500 && entra(P, 'mostrador', P.rumbo.pesos.comercio, 0.225, 0.21) && 'Hay tantas tiendas que los tenderos se compran unos a otros.', fin: 'Se va si el comercio pierde peso.' },
  huerta: { nombre: 'La huerta manda', tono: 'mixto', m: { cosecha: 1.06, demandaT: -3 }, si: (P) => P.pob > 1000 && entra(P, 'huerta', P.rumbo.pesos.huerta, 0.19, 0.165) && 'Los llauradors pesan más aquí que en casi ningún sitio. Las reuniones empiezan a las seis de la mañana.', fin: 'Se va si los campos pierden peso.' },
  dos: { nombre: 'Dos ciudades en una', tono: 'mal', m: { vecinosMeta: -3, valor: 0.02 }, si: (P) => P.pob > 1000 && entra(P, 'dos', P.vida.gini, 0.39, 0.37) && 'Unos pocos ganan mucho. Se cruzan con los demás en el semáforo, cada uno en su ventanilla.', fin: 'Se va si repartes mejor.' },
  palabra: { nombre: 'Gente de palabra', tono: 'bien', m: { protestas: 0.85, votos: 1.04 }, si: (P) => P.lucha.cumplidas >= 2 && P.lucha.cumplidas > P.lucha.rotas * 2 && `Has cumplido ${P.lucha.cumplidas} promesas. La gente desconfía, pero con cariño.`, fin: 'Se pierde si incumples más.' },
  humo: { nombre: 'Promesas de humo', tono: 'mal', m: { protestas: 1.12, votos: 0.96 }, si: (P) => P.lucha.rotas >= 2 && P.lucha.rotas >= P.lucha.cumplidas && `Has roto ${P.lucha.rotas} promesas. Ahora te las piden por escrito y con dos testigos.`, fin: 'Se va si cumples más de las que rompes.' },
  pinar: { nombre: 'El pinar se salvó', tono: 'bien', m: { calidad: 0.6, turismo: 10 }, si: (P) => suceso(P, 'saler', 0, 40) && `En ${cuando(P, 'saler')} escuchaste a los que pedían parar las obras de El Saler.`, fin: 'Dura cuarenta años.' },
  torres: { nombre: 'Torres junto al mar', tono: 'mixto', m: { valor: 0.02, vecinosMeta: -1.5 }, si: (P) => suceso(P, 'saler', 1, 40) && `En ${cuando(P, 'saler')} quitaste los carteles de El Saler. Las vistas son magníficas desde dentro.`, fin: 'Dura cuarenta años.' },
  primeros: { nombre: 'Los primeros en abrir', tono: 'bien', m: { votos: 1.05 }, si: (P) => suceso(P, 'franco', 0, 14) && `En ${cuando(P, 'franco')} no esperaste a que Madrid diera permiso.`, fin: 'Se recuerda catorce años.' },
  cerrojo: { nombre: 'El que no quería votar', tono: 'mal', m: { votos: 0.94 }, si: (P) => suceso(P, 'franco', 2, 14) && `En ${cuando(P, 'franco')} dijiste que aquí no cambiaba nada. Hay quien guarda el recorte.`, fin: 'Se recuerda catorce años.' },
  radio: { nombre: 'La noche de la radio', tono: 'bien', m: { vecinosMeta: 2, influencia: 1.03 }, si: (P) => suceso(P, '23f', 0, 20) && `En ${cuando(P, '23f')} defendiste la democracia en directo.`, fin: 'Se recuerda veinte años.' },
  persiana: { nombre: 'La noche de la persiana bajada', tono: 'mal', m: { vecinosMeta: -2, votos: 0.97 }, si: (P) => suceso(P, '23f', 1, 12) && `En ${cuando(P, '23f')} esperaste en casa a ver quién ganaba.`, fin: 'Se recuerda doce años.' },
  moroso: { nombre: 'Fama de moroso', tono: 'mal', m: { demandaT: -5 }, si: (P) => { const q = P.tropiezos.filter(([, t]) => t === 'quiebra').at(-1); return q && P.mes() - q[0] < 120 && `La Zona quebró en ${Math.floor(q[0] / 12)}. Los bancos tienen la foto en la entrada.`; }, fin: 'Se va diez años después de la quiebra.' },
  europa: { nombre: 'Amigos en Europa', tono: 'bien', m: { turismo: 12, demandaT: 3 }, si: (P) => entra(P, 'europa', P.exterior.europa, 66, 58) && 'En Bruselas saben dónde está Patraix. Algunos lo escriben bien.', fin: 'Se pierde si empeora la relación con Europa.' },
};

// ---- lo que se acerca: la fecha la pone la historia; el golpe lo pones tú ----
const ingresos = (P) => Math.max(200, suma(P.entradas)), caja = (P, n = 24) => ({ nombre: 'Poco dinero guardado', v: n * (1 - lim(P.dinero / (6 * ingresos(P)), 0, 1)), ir: 'cuentas' });
const paro = (P, n) => ({ nombre: 'Gente sin trabajo', v: Math.min(n, P.paro * 1.6), ir: 'zona' }), calle = (P, n) => ({ nombre: 'La calle ya está enfadada', v: Math.min(n, P.lucha.malestar * n / 70), ir: 'vida' }), ahogo = (P, n) => ({ nombre: 'Familias que no llegan a fin de mes', v: Math.min(n, P.vida.ahogo * n / 40), ir: 'vida' });
/** mide: sumandos de 0 a 100 de lo mal que te pilla. que: lo que se oye antes de que pase. golpe: cambia la fuerza del suceso. */
export const VIENEN = {
  petroleo: { mes: mes(1973, 10), antes: 30, golpe: true, nombre: 'El petróleo', que: 'El dueño de la gasolinera ha comprado una calculadora más grande. Todo lo que dependa del petróleo es una apuesta.', mide: (P) => { const T = P.trafico, t = T.coches + T.bus + T.bici + T.andando || 1; let g = 0; for (const p of P.red.parcelas.values()) if (p.sv === 'subestacion' && p.n) g += 800; return [
    { nombre: 'Se va a todo en coche', v: Math.min(28, 70 * T.coches / t), ir: 'trafico' }, { nombre: 'La luz sale del gasóleo', v: 28 * lim(g / Math.max(1, P.produce), 0, 1), ir: 'luz' }, { nombre: 'Casi todo son talleres', v: 20 * lim(P.cuenta.taller / Math.max(1, P.cuenta.puestos) / 0.5, 0, 1), ir: 'zona' }, caja(P)]; } },
  franco: { mes: mes(1975, 11), antes: 26, nombre: 'El día después de Franco', que: 'En Madrid se habla en voz baja de médicos. Nadie dice nada y todo el mundo hace maletas. De cómo llegues dependerá lo que puedas elegir.', mide: (P) => [{ nombre: 'Pocas libertades', v: (6 - libertad(P)) * 9, ir: 'normas' }, { nombre: 'Pocos amigos en Europa', v: Math.max(0, 60 - P.exterior.europa) * 0.6, ir: 'mundo' }, { nombre: 'Vecinos descontentos', v: Math.max(0, 60 - P.grupos.vecinos) * 0.5, ir: 'gobierno' }] },
  autonomia: { mes: mes(1979, 2), antes: 26, nombre: 'Negociar con Madrid', que: 'El nuevo Gobierno quiere saber qué hace con la Zona. Quien llega con dinero propio pide; quien llega sin él, escucha.', mide: (P) => [{ nombre: 'La Zona gana poco por sí misma', v: Math.max(0, 55 - P.riqueza()) * 1.1, ir: 'cuentas' }, { nombre: 'Mala relación con Madrid', v: Math.max(0, 55 - P.madrid) * 0.9, ir: 'gobierno' }] },
  sagunt: { mes: mes(1984, 10), antes: 24, golpe: true, nombre: 'El cierre de los hornos', que: 'En Sagunt se dice que los Altos Hornos no llegan a la jubilación. Ni a la suya ni a la de los obreros.', mide: (P) => [paro(P, 30), { nombre: 'Casi todo son talleres', v: 24 * lim(P.cuenta.taller / Math.max(1, P.cuenta.puestos) / 0.5, 0, 1), ir: 'zona' }, calle(P, 24), caja(P, 20)] },
  d14: { mes: mes(1988, 12), antes: 20, golpe: true, nombre: 'Una huelga general', que: 'Los sindicatos han reservado la misma fecha en todas las imprentas.', mide: (P) => [calle(P, 40), { nombre: 'Salario mínimo bajo', v: (2 - P.leyes.salario) * 14, ir: 'normas' }, ahogo(P, 30)] },
  crisis93: { mes: mes(1992, 10), antes: 26, golpe: true, nombre: 'La resaca del 92', que: 'España está de fiesta: Juegos, Expo y fuegos artificiales. Alguien ha pedido la cuenta y se ha puesto blanco.', mide: (P) => [paro(P, 28), { nombre: 'Se compra fuera más de lo que se vende', v: 24 * lim(P.importa / Math.max(1, P.exporta) / 1.5, 0, 1), ir: 'comercio' }, calle(P, 22), caja(P, 26)] },
  burbuja: { mes: mes(2008, 10), antes: 30, golpe: true, nombre: 'La burbuja', que: 'El banco presta a quien pasa por la acera. Un gato del Cabanyal tiene hipoteca y lleva dos meses sin pagarla.', mide: (P) => [{ nombre: 'Se dejó construir sin freno', v: (P.burbuja ?? 0) * 16, ir: 'gobierno' }, { nombre: 'Alquileres por las nubes', v: lim((P.alquiler - 1) * 50, 0, 22), ir: 'normas' }, { nombre: 'Corrupción', v: Math.min(18, P.corrupcion * 0.4), ir: 'gobierno' }, caja(P, 28)] },
  m15: { mes: mes(2011, 5), antes: 20, golpe: true, nombre: 'Las plazas', que: 'En las tiendas de deportes se agotan las tiendas de campaña. No es temporada.', mide: (P) => [ahogo(P, 28), { nombre: 'Corrupción', v: Math.min(24, P.corrupcion * 0.6), ir: 'gobierno' }, calle(P, 28), paro(P, 20)] },
};
export function exposicion(P, id) { const por = VIENEN[id].mide(P); return { v: lim(por.reduce((s, m) => s + m.v, 0), 0, 100), por }; }
export const NIVEL = (v) => (v < 30 ? ['bien', 'Bien preparada'] : v < 60 ? ['', 'A medias'] : ['mal', 'Nada preparada']);
/** Lo que ya se huele, de lo más cercano a lo más lejano. */
export function seAcerca(P) {
  return Object.entries(VIENEN).filter(([id, E]) => P.vistos[id] === undefined && E.mes > P.mes() && E.mes - P.mes() <= E.antes).map(([id, E]) => ({ id, ...E, faltan: E.mes - P.mes(), ...exposicion(P, id) })).sort((a, b) => a.faltan - b.faltan);
}
export const enCuanto = (n) => (n <= 3 ? 'En nada' : n <= 8 ? 'En medio año' : n <= 15 ? 'En un año, más o menos' : n <= 21 ? 'En año y medio' : 'Dentro de un par de años');

const MAS_ES_MALO = new Set(['compra', 'mundo_madera', 'gasto', 'humo', 'ruido', 'protestas']), SUMAN = new Set(['demandaT', 'demandaV', 'demandaH', 'valor', 'calidad', 'ayuda', 'turismo', 'gasto', 'vecinosMeta', 'madridMeta']);
/** Hace más fuerte o más flojo solo lo malo de una opción. Lo bueno se queda igual. */
export function agrava(e, f) {
  const r = { ...e };
  if (r.malestar > 0) r.malestar = Math.round(r.malestar * f); for (const k in GRUPOS) if (r[k] < 0) r[k] = Math.round(r[k] * f);
  if (r.mod) { let malo = false; const m = Object.fromEntries(Object.entries(r.mod[2]).map(([k, v]) => { const d = SUMAN.has(k) ? v : v - 1; if ((d > 0) !== MAS_ES_MALO.has(k)) return [k, v]; malo = true; return [k, Math.round((SUMAN.has(k) ? v * f : 1 + d * f) * 1000) / 1000]; })); r.mod = [r.mod[0], malo ? Math.max(1, Math.round(r.mod[1] * (0.5 + f / 2))) : r.mod[1], m]; }
  return r;
}

// ---- memoria: los sucesos se acuerdan de lo que hiciste antes ----
const R = (id, l) => (P) => { const x = l[dijo(P, id)]; return x ? { id, anyo: cuando(P, id), texto: x[0], e: x[1] } : null; };
export const RECUERDOS = {
  claveles: R('prensa', { 0: ['Como los periódicos ya respiran, la noticia corre de mano en mano.', { vecinos: 2 }], 1: ['Como todo pasa por tu censura, se enteran por una radio francesa y peor contado.', { vecinos: -3 }] }),
  saler: R('paris', { 0: ['Los estudiantes que dejaste reunirse llevan las mesas de firmas, y te saludan.', { vecinos: 3 }], 1: ['Los estudiantes a los que cerraste las aulas llevan las mesas de firmas. No te saludan.', { vecinos: -3 }] }),
  petroleo: R('nixon', { 0: ['Los dólares que guardaste ayudan a pagar las primeras facturas.', { empresa: 4, comercio: 2 }] }),
  campana: R('saler', { 0: ['En los barrios todavía se habla de cuando escuchaste lo de El Saler.', { vecinos: 3 }], 1: ['En un mitin te han tirado una piña. Era de El Saler.', { vecinos: -3 }] }),
  moncloa: R('petroleo', { 0: ['Las empresas que ayudaste con el petróleo se sientan las primeras.', { empresa: 3 }], 1: ['Quienes se apretaron el cinturón contigo piden que ahora aprieten otros.', { vecinos: -2 }] }),
  '23f': R('franco', { 0: ['Abriste la mano antes que nadie, y esta noche la gente confía en ti.', { vecinos: 3 }], 2: ['Más de uno recuerda que tú tampoco querías que cambiara nada.', { vecinos: -4 }] }),
  d14: R('moncloa', { 0: ['Los sindicatos no olvidan que pactaste cuando hacía falta.', { malestar: -4, vecinos: 2 }], 1: ['Los sindicatos no olvidan que te levantaste de la mesa.', { malestar: 4 }] }),
  ladrillo: R('saler', { 0: ['Ya paraste una vez el hormigón, en El Saler. Te lo recuerdan con una foto.', { vecinos: 2, empresa: -2 }], 1: ['Los mismos que construyeron en El Saler vuelven con otra maqueta.', { empresa: 3, corrupcion: 2 }] }),
  burbuja: R('crisis93', { 1: ['La gente recuerda que en la otra crisis hubo obra pública, y espera lo mismo.', { vecinos: 2 }] }),
  m15: R('burbuja', { 0: ['En las pancartas están tus recortes, con fecha y todo.', { malestar: 5, vecinos: -2 }], 2: ['Hay familias en la plaza que siguen en su casa gracias a ti.', { malestar: -5, vecinos: 3 }] }),
  banco: R('ladrillo', { 1: ['Como frenaste el ladrillo, aquí hay menos pisos vacíos en los libros del banco.', { empresa: 3 }], 0: ['En los libros del banco aparecen, uno a uno, los solares que recalificaste.', { corrupcion: 5, vecinos: -3 }] }),
  vives: R('m15', { 0: ['Bajaste a escuchar a la plaza. Los padres esperan que hagas lo mismo.', { vecinos: 3 }], 2: ['Ya desalojaste una plaza. Nadie se sorprende, y eso es lo peor.', { malestar: 5 }] }),
  cabanyal: R('lrau', { 0: ['El agente urbanizador ya conoce el camino. Trae otra maqueta.', { empresa: 3, vecinos: -2 }], 2: ['Una vez dijiste que aquí decide el dueño. Hoy lo llevan en una camiseta.', { vecinos: 3 }] }),
  octubre: R('estatutos', { 0: ['En Barcelona recuerdan que apoyaste su estatuto.', { catalunya: 5 }], 2: ['En Barcelona recuerdan que dijiste que lo tuyo era distinto.', { catalunya: -5 }] }),
};

/** Un suceso histórico, tal y como llega a esta ciudad: con lo que recuerda la gente y con la fuerza que le toca. */
export function enTuCiudad(P, s) {
  const V = VIENEN[s.id], r = RECUERDOS[s.id]?.(P); if (!V && !r) return s;
  let op = s.op, pilla = null;
  if (V) { const x = exposicion(P, s.id), f = 0.6 + 0.8 * (x.v / 100), peor = x.por.filter((m) => m.v >= 5).sort((a, b) => b.v - a.v).slice(0, 2).map((m) => m.nombre.toLowerCase()), d = Math.round((f - 1) * 100), [c, n] = NIVEL(x.v);
    pilla = { c, texto: `${n}${x.v >= 30 && peor.length ? `: ${peor.join(' y ')}` : ''}.${V.golpe ? (d > 2 ? ` El golpe es un ${d} % más fuerte.` : d < -2 ? ` El golpe es un ${-d} % más flojo.` : '') : ''}` };
    if (V.golpe) op = op.map((o) => ({ ...o, e: agrava(o.e, f) })); }
  if (r) op = op.map((o) => { const e = { ...o.e }; for (const [k, v] of Object.entries(r.e)) e[k] = (e[k] ?? 0) + v; return { ...o, e }; });
  return { ...s, op, pilla, recuerda: r && { anyo: r.anyo, texto: r.texto } };
}

// ---- pactos de gobierno: votos a cambio de normas ----
/** pide: normas que tienen que estar por lo menos (o como mucho, si max) en ese punto. */
export const SOCIOS = {
  vecinos: { pide: [['salario', 1], ['alquiler', 1]], texto: 'Sus votos, a cambio de sueldos y alquileres.' },
  comercio: { pide: [['tienda', 1], ['reparto', 1, true]], texto: 'Sus votos, a cambio de cuidar la tienda y no apretar a los dueños.' },
  huerta: { pide: [['campo', 1], ['lengua', 1]], texto: 'Sus votos, a cambio de ayudar al campo y respetar la lengua.' },
};
const va = (P, [k, n, max]) => (max ? P.leyes[k] <= n : P.leyes[k] >= n);
export const condiciones = (P, k) => SOCIOS[k].pide.map((c) => ({ texto: `${LEYES[c[0]].nombre}: ${c[2] ? 'como mucho' : 'al menos'} «${LEYES[c[0]].niveles[c[1]].toLowerCase()}»`, ok: va(P, c), ir: LEYES[c[0]].ayuda ? 'ayudas' : 'normas' }));
export const PLAZO = 10, PUNTOS = 15;
export function pegaSocio(P, k) {
  return P.regimen() !== 'democracia' || P.oposicion ? 'Solo cuando gobiernas con Parlamento' : P.rumbo.socio ? 'Ya tienes un pacto' : P.parlamento.escanos.tuyo >= MAYORIA ? 'Tienes mayoría: no necesitas a nadie' : !P.parlamento.escanos[k] ? 'No tiene escaños' : P.influencia < PUNTOS ? `Te faltan puntos de política: cuesta ${PUNTOS}` : '';
}
export function pactarCon(P, k) { if (!SOCIOS[k] || pegaSocio(P, k)) return false; P.gastar('politica', PUNTOS); P.rumbo.socio = { k, falla: 0 }; P.efecto({ [k]: 5 }); P.diario.unshift({ mes: P.mes(), titulo: `Pacto de gobierno con ${PARTIDOS[k].nombre}`, tipo: 'inventado' }); return true; }
export function romperPacto(P) { const s = P.rumbo.socio; if (!s) return false; P.rumbo.socio = null; P.efecto({ [s.k]: -9, influencia: -12 }); P.diario.unshift({ mes: P.mes(), titulo: `Se rompe el pacto con ${PARTIDOS[s.k].nombre}`, tipo: 'inventado' }); return true; }

/** Los años en el despacho cansan: cada elección seguida que ganas quita algunos votos. */
export const cansancio = (P) => 1 - Math.min(0.24, 0.04 * P.rumbo.seguidas);
/** Partidas de antes de que esto existiera. */
export const ponRumbo = (P) => { P.rumbo.seguidas = P.ultimaVotacion === null || P.oposicion ? 0 : 1 + Math.floor((P.ultimaVotacion - VOTACION) / 48); P.rumbo.pesos = pesos(P); P.rumbo.rasgos = Object.keys(RASGOS).filter((k) => RASGOS[k].si(P)); };

/** Cada mes. Devuelve los rasgos nuevos y los que se van, para contarlos. */
export function cerrarRumbo(P) {
  const Z = P.rumbo, w = pesos(P); for (const k in w) Z.pesos[k] += (w[k] - Z.pesos[k]) * 0.08;
  const ahora = Object.keys(RASGOS).filter((k) => RASGOS[k].si(P)), nuevos = ahora.filter((k) => !Z.rasgos.includes(k)), fuera = Z.rasgos.filter((k) => !ahora.includes(k)); Z.rasgos = ahora;
  const s = Z.socio; if (s) { if (P.oposicion || P.regimen() !== 'democracia') Z.socio = null; else if (condiciones(P, s.k).every((c) => c.ok)) { s.falla = 0; } else if (++s.falla >= PLAZO) { romperPacto(P); P.nota = `${PARTIDOS[s.k].nombre} rompe el pacto: no cumpliste lo firmado.`; } }
  return { nuevos, fuera };
}
