// Aquí no se acaba la partida: se tropieza. Perder el despacho, el dinero o la confianza de Madrid se paga durante años, y la ciudad sigue.
const limitar = (v, a, b) => Math.max(a, Math.min(b, v));

/** Lo que hace cada partido cuando te gana: pone sus impuestos y su manera de llevar la Zona. */
export const PROGRAMAS = {
  vecinos: { impuestos: { vivienda: 8, comercio: 10, taller: 12, huerta: 7 }, m: { calidad: 2, gasto: 60 }, hace: 'Bajan el impuesto a las casas, lo suben a la industria y gastan más en los barrios.' },
  comercio: { impuestos: { vivienda: 10, comercio: 6, taller: 8, huerta: 8 }, m: { ventas: 1.03, calidad: -1 }, hace: 'Bajan los impuestos a tiendas y fábricas. Los barrios, para otro día.' },
  huerta: { impuestos: { vivienda: 9, comercio: 10, taller: 12, huerta: 4 }, m: { demandaH: 14, obras: 0.92 }, hace: 'Protegen la huerta y las obras van más despacio.' },
};
/** Hasta dónde se puede deber: seis millones, o cuatro meses de ingresos si la ciudad es grande. */
export const topeDeuda = (P) => Math.max(6000, 4 * Object.values(P.entradas ?? {}).reduce((a, b) => a + b, 0));

/** Dinero parado: años de ingresos guardados por encima de siete meses. La gente pregunta para qué, y Madrid no pregunta. */
export const parado = (P) => (P.dinero < 20000 ? 0 : Math.max(0, P.dinero / (12 * Math.max(500, Object.values(P.entradas ?? {}).reduce((a, b) => a + b, 0))) - 0.45));

/** Por qué no puedes tocar impuestos ni leyes ahora mismo, o una cadena vacía. */
export function atadas(P) {
  if (P.oposicion) return `Estás en la oposición hasta las próximas elecciones, en ${Math.floor((P.ultimaVotacion + 48) / 12)}`;
  const q = (P.intervenida ?? 0) - P.luna();
  return q > 0 ? `La Zona está intervenida: quedan ${q} ${q === 1 ? 'mes' : 'meses'}` : '';
}

const TROPIEZOS = {
  eleccion: (P, de) => {
    P.oposicion = de; P.impuestos = { ...PROGRAMAS[de].impuestos }; P.epoca = 2;
    return { titulo: 'Has perdido las elecciones', texto: `Otro partido se queda con el despacho cuatro años. ${PROGRAMAS[de].hace}`, sigue: 'Tú pasas a concejal de Obras, que nadie quería: sigues trazando calles, zonas y servicios, pero no tocas impuestos, leyes ni ministros hasta las próximas elecciones. Gobernar desgasta, y ahora gobiernan ellos.' };
  },
  madrid: (P) => {
    P.intervenida = P.luna() + 12; P.madrid = 42; P.malos = 0; P.quieto = 0; P.gabinete = {}; P.ordenanzas = []; for (const k of ['prensa', 'calle', 'sindicatos', 'lengua']) P.leyes[k] = 0; P.efecto({ vecinos: -6, influencia: -40, malestar: 8 });
    return { titulo: 'Madrid te manda un interventor', texto: 'Una llamada del Pardo. Muy corta. Al día siguiente hay un señor con bigote sentado en tu silla.', sigue: 'Durante un año no tocas impuestos, leyes ni ministros. Ha cesado a todos los tuyos y ha cerrado la mano con las libertades. Puedes seguir construyendo. En la comida familiar, tu cuñado no dice nada, y eso es lo peor.' };
  },
  quiebra: (P) => {
    const entra = Object.values(P.entradas).reduce((x, v) => x + v, 0), cuota = Math.round(Math.min((-P.dinero * 1.15) / 72, Math.max(20, entra * 0.08))); P.prestamos = []; P.mods = P.mods.filter((m) => m.nombre !== 'Devolver el rescate'); // un rescate sustituye al anterior: si se suman, no se sale nunca
    P.dinero = 900; P.rescates = (P.rescates ?? 0) + 1; P.intervenida = P.luna() + 8;
    for (const k in P.impuestos) P.impuestos[k] = Math.max(P.impuestos[k], P.regimen() === 'democracia' ? 11 : 12);
    P.mods.push({ nombre: 'Devolver el rescate', meses: 72, m: { gasto: cuota } }); P.efecto({ vecinos: -9, comercio: -9, huerta: -5, empresa: -9, madrid: -8, influencia: -25 });
    return { titulo: 'La Zona, en quiebra', texto: P.rescates > 1 ? 'Otra vez. El director del banco ya ni se levanta cuando entras.' : 'Resulta que no se arreglaba en cuatro días. Los bancos cierran el grifo y Madrid paga la deuda con cara de asco.', sigue: `Empiezas de nuevo con la caja casi vacía. Han subido los impuestos, durante ocho meses no los tocas y devolverás ${cuota}.000 pesetas al mes durante seis años.` };
  },
  juicio: (P) => {
    P.intervenida = P.luna() + 10; P.corrupcion = 5; P.gabinete = { hacienda: 'primo' }; P.efecto({ vecinos: -16, comercio: -7, empresa: -5, influencia: -50, madrid: -10 });
    return { titulo: 'A juicio', texto: 'El juez cree a la libreta. Pagaste a gente que pegaba a gente, y ahora lo sabe todo el mundo.', sigue: 'Diez meses inhabilitado. Mientras tanto firma tu primo, que ha puesto un futbolín en el despacho.' };
  },
};

export function tropezar(P, id, dato) {
  const c = TROPIEZOS[id](P, dato); (P.tropiezos ??= []).push([P.mes(), id]);
  P.diario.unshift({ mes: P.mes(), titulo: c.titulo, tipo: 'inventado' }); P.golpe = c; P.novedad = 'golpe';
}

/** Cada mes: el que gobierna se desgasta, y así se puede volver. */
export function gobiernaOtro(P) {
  if (!P.oposicion) return;
  P.impuestos = { ...PROGRAMAS[P.oposicion].impuestos };
  for (const k in P.grupos) P.grupos[k] = limitar(P.grupos[k] + (k === P.oposicion ? 0.05 : 0.22), 0, 100);
}
