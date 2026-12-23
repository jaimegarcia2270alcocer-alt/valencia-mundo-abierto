// La Albufera: el lago, la Devesa, El Palmar y El Saler. Cuatro voces que quieren cosas distintas de la misma agua.
import { noticia } from './prensa.js';

const lim = (v, a, b) => Math.max(a, Math.min(b, v));
export const PRECIO_LAGO = { dinero: 2400, puntos: 18 };
export const PRECIO_BARCA = 26, PLAZAS = 6; // barcas que caben en cada embarcadero

export const VOCES = {
  palmar: { nombre: 'Pescadores de El Palmar', quiere: 'agua limpia, anguilas y que nadie de fuera les explique el lago' },
  saler: { nombre: 'Vecinos de El Saler', quiere: 'autobús, silencio, menos coches y más sitio para aparcar. Todo a la vez' },
  llauradors: { nombre: 'Llauradors del arroz', quiere: 'el agua cuando la piden y los campos secos cuando toca' },
  patos: { nombre: 'Los patos', quiere: 'agua, cañas y que los dejen en paz. No votan, pero salen en las fotos' },
};
/** Quién manda en las compuertas de las golas. En la historia real se cierran el 1 de noviembre para inundar los arrozales: es la perellonà. */
export const COMPUERTAS = {
  arroz: { nombre: 'Como toda la vida', texto: 'Se cierran en noviembre, los campos se inundan y se vacían en enero. Es la perellonà, y existe de verdad.', meta: { llauradors: 9, patos: 4, palmar: 2, saler: 0 }, agua: 0, pesca: 1, visitas: 1 },
  lago: { nombre: 'Agua alta todo el año', texto: 'El lago respira y los patos hacen fiesta. El arroz se ahoga y los mosquitos opinan.', meta: { llauradors: -20, patos: 15, palmar: 8, saler: -9 }, agua: 7, pesca: 1.2, visitas: 1.08 },
  ciudad: { nombre: 'Agua baja', texto: 'Menos mosquitos y campos siempre secos. También menos lago, que era la gracia.', meta: { llauradors: 3, patos: -18, palmar: -13, saler: 8 }, agua: -9, pesca: 0.7, visitas: 0.86 },
};
export const PRECIOS = [['Barato', 0.012, 1.3], ['Normal', 0.021, 1], ['De turista', 0.036, 0.66]];
export const PAJA = [['Que la quemen', 'Es rápido, es barato y se ve desde el espacio.', { llauradors: 5, saler: -8, patos: -4 }, 0, -1.2], ['Pagar para recogerla', 'Cuesta dinero cada otoño, pero se respira.', { llauradors: -2, saler: 5, patos: 4 }, 0.22, 0.6]];

/** da: lo que cambia. meta: hacia dónde tira el humor de cada voz. mes: lo que cuesta cada mes. */
export const OBRAS = {
  palmar: { nombre: 'Embarcadero de El Palmar', dinero: 160, meses: 2, emb: true, texto: 'Barcas, anguilas y catorce restaurantes que dicen ser el original.', meta: { palmar: 5 } },
  pujol: { nombre: 'Embarcadero del Pujol', dinero: 170, meses: 2, emb: true, texto: 'Desde aquí se ve la puesta de sol. Es lo único de la ciudad que nunca llega tarde.', meta: { saler: 2 }, visitas: 1.12 },
  silla: { nombre: 'Embarcadero de Silla', dinero: 150, meses: 2, emb: true, texto: 'El puerto pequeño del otro lado. Sin turistas todavía: lo descubrirán.', meta: { llauradors: 2 } },
  catarroja: { nombre: 'Embarcadero de Catarroja', dinero: 150, meses: 2, emb: true, texto: 'Vela latina, astilleros de barcas y discusiones sobre quién las hace mejor.', meta: { palmar: 1 } },
  hierro: { nombre: 'Compuertas de hierro', dinero: 620, meses: 5, texto: 'Las de madera se abren cuando quieren. Con estas se nota menos cada cambio de nivel.', meta: { llauradors: 5, patos: 2 } },
  bus: { nombre: 'Autobús a El Saler y El Palmar', dinero: 240, meses: 2, mes: 11, texto: 'Pasa cada hora. Los vecinos dirán que pasa poco y que hace mucho ruido.', meta: { saler: 11, palmar: 6 }, visitas: 1.35 },
  parador: { nombre: 'Hotel con campo de golf', dinero: 1500, meses: 9, desde: 1966, sin: ['parque'], texto: 'Dieciocho hoyos entre las dunas. Los patos creen que es para ellos.', meta: { saler: -5, patos: -9 }, turismo: 34, visitas: 1.08 },
  colector: { nombre: 'Colector de aguas sucias', dinero: 3400, meses: 12, mes: 16, desde: 1980, texto: 'Lo que tira la ciudad deja de acabar en el lago. Nadie lo inaugurará con ganas: es un tubo.', meta: { palmar: 11, patos: 9 }, limpia: 0.55 },
  dunas: { nombre: 'Rehacer las dunas', dinero: 900, meses: 10, mes: 4, desde: 1981, texto: 'Plantar, vallar y esperar veinte años. En la historia real el Ayuntamiento abrió un vivero para esto en 1981.', meta: { patos: 9, saler: 4 }, visitas: 1.08 },
  parque: { nombre: 'Declararla parque natural', dinero: 300, puntos: 20, meses: 6, mes: 9, desde: 1986, texto: 'En la historia real se declaró el 8 de julio de 1986. Protege el lago y llena de permisos la vida de todos los demás.', meta: { patos: 17, palmar: -5, llauradors: -7, saler: 3 }, visitas: 1.18, limpia: 0.88 },
  filtro: { nombre: 'Filtro verde', dinero: 1900, meses: 9, mes: 8, desde: 2006, texto: 'Un arrozal convertido en humedal que limpia el agua con cañas y paciencia. El de verdad, el Tancat de la Pipa, funciona desde 2009.', meta: { patos: 9, palmar: 4 }, limpia: 0.72 },
  electricas: { nombre: 'Barcas con motor eléctrico', dinero: 700, meses: 5, desde: 2012, texto: 'No hacen ruido ni humo. Los barqueros viejos dicen que así no se enteran de si va o no va.', meta: { patos: 6, saler: 4 }, visitas: 1.06, limpia: 0.94 },
};

export const nuevaAlbufera = () => ({ mia: null, agua: 74, compuertas: 'arroz', barcas: 0, precio: 1, paja: 0, obras: [], obra: null, voz: { palmar: 55, saler: 52, llauradors: 56, patos: 64 }, gente: 0, ingreso: 0, gasto: 0, pesca: 0, turismo: 0, m: {} });

export function pegaLago(P) {
  if (P.albufera.mia !== null) return 'Ya es tuya'; if (!P.abierto('albufera')) return 'Todavía no se vende'; if (P.dinero < PRECIO_LAGO.dinero) return 'Te falta dinero';
  return P.puntos.desarrollo < PRECIO_LAGO.puntos ? `Te faltan puntos de desarrollo: ${Math.ceil(PRECIO_LAGO.puntos - P.puntos.desarrollo)}` : '';
}
export function comprarLago(P) {
  const mal = pegaLago(P); if (mal) return mal; P.dinero -= PRECIO_LAGO.dinero; P.gastar('desarrollo', PRECIO_LAGO.puntos); P.albufera.mia = P.luna();
  const l = P.red.albufera; for (const k of l) P.red.terrenos.add(k); P.parcelar(l); P.red.cambio++;
  noticia(P, 'La Albufera ya tiene dueño', 'El Ayuntamiento compra un lago. En El Palmar preguntan si las anguilas van incluidas.', 'ciudad', 9); cerrarAlbufera(P, false); return '';
}

export const huecosBarcas = (P) => P.albufera.obras.filter((k) => OBRAS[k].emb).length * PLAZAS;
export function pegaBarca(P) { const A = P.albufera; return !A.obras.some((k) => OBRAS[k].emb) ? 'Primero, un embarcadero' : A.barcas >= huecosBarcas(P) ? 'No caben más: otro embarcadero' : P.dinero < PRECIO_BARCA ? 'No hay dinero' : ''; }
export function ponerBarca(P, n) { const A = P.albufera; if (n < 0) { if (!A.barcas) return 'No queda ninguna'; A.barcas--; P.dinero += PRECIO_BARCA * 0.4; } else { const mal = pegaBarca(P); if (mal) return mal; A.barcas++; P.dinero -= PRECIO_BARCA; } cerrarAlbufera(P, false); return ''; }

export function pegaObra(P, k) {
  const A = P.albufera, O = OBRAS[k]; if (A.obras.includes(k)) return 'Hecho'; if (A.obra) return A.obra.id === k ? `Quedan ${A.obra.meses} meses` : 'Ya hay una obra en marcha';
  if (O.desde && P.anyo() < O.desde) return `A partir de ${O.desde}`; const contra = O.sin?.find((c) => A.obras.includes(c)); if (contra) return `No se puede con: ${OBRAS[contra].nombre.toLowerCase()}`;
  return P.dinero < O.dinero ? 'Te falta dinero' : O.puntos && P.influencia < O.puntos ? `Hacen falta ${O.puntos} de política` : '';
}
export function empezarObra(P, k) { const mal = pegaObra(P, k); if (mal) return mal; const O = OBRAS[k]; P.dinero -= O.dinero; if (O.puntos) P.influencia -= O.puntos; P.albufera.obra = { id: k, meses: O.meses }; return ''; }
export function cambiarLago(P, k, v) {
  const A = P.albufera; if (A[k] === v) return 'Ya está así'; if (k === 'compuertas') { if (P.influencia < 4) return 'Faltan 4 de política'; P.influencia -= 4; if (!A.obras.includes('hierro')) for (const q in A.voz) A.voz[q] = lim(A.voz[q] - 3, 0, 100); }
  A[k] = v; cerrarAlbufera(P, false); return '';
}

/** Lo que aguantaría el lago con la ciudad de hoy: la suciedad que llega menos la que se limpia. */
export function metaAgua(P) {
  const A = P.albufera, sucia = P.pob / 1500 + (P.cuenta?.taller ?? 0) / 300 + A.barcas * (A.obras.includes('electricas') ? 0.05 : 0.3), limpia = A.obras.reduce((k, o) => k * (OBRAS[o].limpia ?? 1), 1) * (P.sedes?.depuradora ? 0.85 : 1);
  return lim(90 - sucia * limpia + COMPUERTAS[A.compuertas].agua, 4, 96);
}
const EPOCA = [0.45, 0.5, 0.75, 1, 1.15, 1.35, 1.6, 1.7, 1.25, 0.95, 0.7, 0.5]; // cuánta gente se anima cada mes
export function visitasLago(P) {
  const A = P.albufera; if (!A.barcas) return 0; const quiere = (140 + P.pob * 0.035 + Math.max(0, P.mod('turismo', 0) - A.turismo) * 5) * A.obras.reduce((k, o) => k * (OBRAS[o].visitas ?? 1), 1) * COMPUERTAS[A.compuertas].visitas * PRECIOS[A.precio][2] * EPOCA[P.luna() % 12] * (0.35 + A.agua / 110) * (0.7 + A.voz.palmar / 170);
  return Math.min(A.barcas * 230, quiere);
}

/** Cada mes: el agua, el humor de las cuatro voces, las barcas y las obras. */
export function cerrarAlbufera(P, mes = true) {
  const A = P.albufera; if (A.mia === null) return; const n = P.luna() % 12, C = COMPUERTAS[A.compuertas], pr = P.productividad?.() ?? 1;
  if (mes) {
    A.agua += (metaAgua(P) - A.agua) * 0.035;
    for (const k in A.voz) {
      let m = 50 + (C.meta[k] ?? 0) + A.obras.reduce((s, o) => s + (OBRAS[o].meta?.[k] ?? 0), 0) + (PAJA[A.paja][2][k] ?? 0) * (P.anyo() >= 1985 ? 1 : 0.4);
      if (k === 'palmar') m += (A.agua - 58) * 0.42 + Math.min(10, A.barcas * 0.8); if (k === 'patos') m += (A.agua - 55) * 0.4 - A.barcas * (A.obras.includes('electricas') ? 0.1 : 0.45); if (k === 'saler') m -= Math.max(0, A.gente - 900) / 160;
      if (P.hechos.includes('salerurba')) m += { saler: -12, patos: -16, palmar: -4, llauradors: 0 }[k]; if (P.hechos.includes('salerpoble')) m += { saler: 9, patos: 8, palmar: 2, llauradors: 0 }[k];
      A.voz[k] = lim(A.voz[k] + (lim(m, 3, 97) - A.voz[k]) * 0.06, 0, 100);
    }
    if (A.obra && --A.obra.meses <= 0) { const id = A.obra.id, O = OBRAS[id]; A.obras.push(id); A.obra = null; if (O.emb) A.barcas = Math.min(huecosBarcas(P), A.barcas + 2); noticia(P, `Terminado: ${O.nombre.toLowerCase()}`, O.texto, 'ciudad', 6); P.red.cambio++; }
  }
  const v = visitasLago(P); A.gente = Math.round(v); A.pesca = Math.max(0, 7 * C.pesca * lim((A.agua - 12) / 60, 0, 1.3) * lim(A.voz.palmar / 60, 0.3, 1.3)) * pr;
  A.ingreso = v * PRECIOS[A.precio][1] * pr + A.pesca * 0.4; A.turismo = v * 0.007 + A.obras.reduce((s, o) => s + (OBRAS[o].turismo ?? 0), 0);
  A.gasto = (A.barcas * 0.7 + A.obras.reduce((s, o) => s + (OBRAS[o].mes ?? 0), 0) + 3 + ([8, 9, 10].includes(n) ? PAJA[A.paja][3] * 90 : 0)) * pr;
  A.m = { turismo: A.turismo, calidad: (A.agua - 45) / 45 + (A.voz.saler - 50) / 60 + ([8, 9].includes(n) ? PAJA[A.paja][4] : 0), cosecha: 1 + (A.voz.llauradors - 50) / 900, vecinosMeta: (A.voz.saler + A.voz.palmar + A.voz.patos * 0.6 - 130) / 30 };
}

const V = (P) => P.albufera, tuya = (P) => V(P).mia !== null;
/** Con fecha: pasaron de verdad. */
export const FECHAS_LAGO = [
  { mes: 1977 * 12 + 9, id: 'canasybarro', si: tuya, de: 'campo', tipo: 'real', titulo: 'Ruedan «Cañas y barro»', texto: 'Otoño de 1977. Televisión Española rueda en El Palmar la novela de Blasco Ibáñez. En tu Zona, medio pueblo quiere salir y el otro medio explica cómo se rema de verdad.', op: [
    { t: 'Prestarles barcas y barraca', e: { lago: { palmar: 7 }, mod: ['Todos quieren ver el lago de la tele', 18, { turismo: 28 }] } }, { t: 'Cobrarles el agua (150)', e: { dinero: 150, lago: { palmar: -3 } } }] },
  { mes: 1986 * 12 + 6, id: 'parque86', si: (P) => tuya(P) && !V(P).obras.includes('parque'), de: 'campo', tipo: 'real', titulo: 'La Albufera, parque natural', texto: '8 de julio de 1986. La Generalitat real declaró parque natural el lago, los arrozales y la Devesa. En la Zona te preguntan a qué esperas.', op: [
    { t: 'Firmarlo hoy mismo', e: { lagoObra: 'parque', lago: { patos: 10, llauradors: -7 }, vecinos: 4 } }, { t: 'Lo estudiaremos', e: { lago: { patos: -6, llauradors: 4 }, europa: -3 } }] },
  { mes: 1998 * 12 + 9, id: 'pescadoras', si: tuya, de: 'orden', tipo: 'real', titulo: 'Las mujeres de El Palmar quieren pescar', texto: 'Octubre de 1998. Un juzgado da la razón a las mujeres a las que la comunidad de pescadores no dejaba entrar en el sorteo del lago. En la historia real lo confirmó el Supremo en 2001.', op: [
    { t: 'Que entren en el próximo sorteo', e: { lago: { palmar: -5 }, vecinos: 7, europa: 5, influencia: 4 } }, { t: 'Que lo arreglen entre ellos', e: { lago: { palmar: 4 }, vecinos: -7, europa: -4 } }] },
];
/** Sin fecha: inventados, con cariño. */
export const AZAR_LAGO = [
  { id: 'l_bus', de: 'obras', tipo: 'inventado', peso: 2.4, cuando: (P) => tuya(P) && V(P).obras.includes('bus'), titulo: 'El vecino de El Saler', texto: 'Ha venido a quejarse de que el autobús pasa poco. Media hora después ha vuelto a quejarse de que pasa mucho. Dice que son dos vecinos distintos, pero lleva la misma camisa.', op: [
    { t: 'Poner un banco para que espere (40)', e: { dinero: -40, lago: { saler: 6 } } }, { t: 'Nombrarlo inspector de autobuses', e: { lago: { saler: 9, palmar: -3 }, corrupcion: 1 } }, { t: 'Darle hora para dentro de un mes', e: { lago: { saler: -5 } } }] },
  { id: 'l_concejal', de: 'orden', tipo: 'inventado', peso: 2, cuando: (P) => tuya(P) && V(P).barcas > 1, titulo: 'Se ha perdido un concejal en el lago', texto: 'Salió a inaugurar una caña y no ha vuelto. Lo han visto en El Palmar, delante de un all i pebre, preguntando si allí también le buscan.', op: [
    { t: 'Mandar una barca a por él (30)', e: { dinero: -30, vecinos: 2 } }, { t: 'Dejarlo allí hasta el lunes', e: { lago: { palmar: 5 }, corrupcion: -1 } }] },
  { id: 'l_chorizo', de: 'hacienda', tipo: 'inventado', peso: 2, cuando: (P) => tuya(P), titulo: 'Un cocinero le pone chorizo al arroz', texto: 'Ha venido de fuera, sale en una revista y ha abierto a cien metros de El Palmar. Hay una comisión en la puerta. Traen cucharas de madera y no es para comer.', op: [
    { t: 'Protección policial para el cocinero', e: { lago: { palmar: -8 }, comercio: 4, europa: 3 } }, { t: 'Norma: eso se llama «arroz con cosas»', e: { lago: { palmar: 9 }, vecinos: 5, comercio: -2 } }, { t: 'Probarlo', e: { lago: { palmar: -3 }, vecinos: 1, influencia: 3 } }] },
  { id: 'l_mosquito', de: 'obras', tipo: 'basado', peso: (P) => (V(P).compuertas === 'lago' ? 4 : 2), cuando: (P) => tuya(P) && [5, 6, 7, 8].includes(P.luna() % 12), titulo: 'El mosquito ha vuelto', texto: 'En El Saler se cena con manga larga. Una vecina asegura que uno le abrió la nevera.', op: [
    { t: 'Fumigar (180)', e: { dinero: -180, lago: { saler: 8, patos: -9, palmar: -4 } } }, { t: 'Casas para murciélagos (90)', e: { dinero: -90, lago: { saler: 3, patos: 5 } } }, { t: 'Repartir abanicos', e: { lago: { saler: -6 } } }] },
  { id: 'l_ocaso', de: 'orden', tipo: 'inventado', peso: 2, cuando: (P) => tuya(P) && V(P).barcas > 5, titulo: 'Choque de barcas a la puesta de sol', texto: 'Dos barqueros se dieron de frente. Los dos miraban el sol. Los pasajeros aplaudieron: creían que iba incluido.', op: [
    { t: 'Farolillos y normas (70)', e: { dinero: -70, lago: { palmar: -2, saler: 3 } } }, { t: 'Cobrar el choque como extra', e: { dinero: 40, lago: { palmar: 4, saler: -4 } } }] },
  { id: 'l_nivel', de: 'campo', tipo: 'basado', peso: 3, cuando: (P) => tuya(P) && [9, 10, 11].includes(P.luna() % 12), titulo: 'La guerra de las compuertas', texto: 'Los llauradors piden cerrar ya para inundar los campos. Los pescadores piden dos semanas. Alguien ha cambiado el candado y nadie sabe nada, aunque todos miran al mismo.', op: [
    { t: 'Cerrar ya', e: { lago: { llauradors: 8, palmar: -7 } } }, { t: 'Esperar dos semanas', e: { lago: { llauradors: -7, palmar: 8 } } }, { t: 'Que lo decida el del candado', e: { lago: { llauradors: 2, palmar: 2 }, vecinos: -2 } }] },
  { id: 'l_peces', de: 'campo', tipo: 'basado', peso: 5, cuando: (P) => tuya(P) && V(P).agua < 42, titulo: 'Peces muertos en la orilla', texto: 'El agua está verde y huele. Llega lo que tira la ciudad, y el lago no puede con todo.', op: [
    { t: 'Limpiar y avisar a la gente (350)', e: { dinero: -350, lago: { agua: 5, palmar: 5 }, vecinos: 3 } }, { t: 'Multar a las fábricas que vierten', e: { dinero: 120, lago: { agua: 4, palmar: 4 }, empresa: -9 } }, { t: '«Es que el verde está de moda»', e: { lago: { palmar: -9, patos: -4 }, vecinos: -7 } }] },
  { id: 'l_paja', de: 'campo', tipo: 'basado', peso: 3, cuando: (P) => tuya(P) && P.anyo() >= 1985 && V(P).paja === 0 && [9, 10].includes(P.luna() % 12), titulo: 'Humo de paja de arroz', texto: 'Se ha acabado la siega y arden los rastrojos. El humo entra en la ciudad y la ropa tendida vuelve a oler a campo. Demasiado.', op: [
    { t: 'Recoger la paja y pagarlo', e: { lagoPaja: 1, lago: { llauradors: 2, saler: 5 } } }, { t: 'Que sigan: siempre se ha hecho', e: { lago: { llauradors: 5, saler: -5 }, vecinos: -4 } }] },
  { id: 'l_corte', de: 'orden', tipo: 'inventado', peso: 6, cuando: (P) => tuya(P) && V(P).voz.saler < 34, titulo: 'El Saler corta la carretera', texto: 'Sillas de playa en mitad del asfalto, una sombrilla y tortilla para todos. Piden que pasen menos coches. De momento lo han conseguido.', op: [
    { t: 'Ir y sentarse con ellos', e: { influencia: -6, lago: { saler: 14 }, vecinos: 3 } }, { t: 'Prometer un aparcamiento y arrancarles los coches (220)', e: { dinero: -220, lago: { saler: 10, patos: -5 } } }, { t: 'Mandar la grúa', e: { lago: { saler: -10 }, malestar: 6, madrid: 3 } }] },
  { id: 'l_paellas', de: 'campo', tipo: 'inventado', peso: 6, cuando: (P) => tuya(P) && V(P).voz.palmar < 34, titulo: 'Huelga de paellas en El Palmar', texto: 'Todas las cocinas cerradas en domingo. Quinientos coches dan vueltas al pueblo con hambre. Un señor de Madrid ha preguntado si hay menú del día y han tenido que sacarlo en barca.', op: [
    { t: 'Darles voz y voto en las compuertas', e: { influencia: -8, lago: { palmar: 16, llauradors: -5 } } }, { t: 'Pagar una limpieza de canales (300)', e: { dinero: -300, lago: { palmar: 11, agua: 3 } } }, { t: 'Repartir bocadillos', e: { dinero: -20, lago: { palmar: -8 }, comercio: -4 } }] },
  { id: 'l_tractores', de: 'campo', tipo: 'inventado', peso: 6, cuando: (P) => tuya(P) && V(P).voz.llauradors < 34, titulo: 'Tractores en la plaza', texto: 'Han venido treinta llauradors con agua hasta las rodillas. El agua la han traído ellos, en cubos, para que se entienda.', op: [
    { t: 'Pagar la cosecha perdida (450)', e: { dinero: -450, lago: { llauradors: 15 }, huerta: 5 } }, { t: 'Bajar el agua dos meses', e: { lago: { llauradors: 11, patos: -9, palmar: -4 } } }, { t: 'Pedirles que frieguen al salir', e: { lago: { llauradors: -7 }, huerta: -8 } }] },
  { id: 'l_mudanza', de: 'campo', tipo: 'inventado', peso: 5, cuando: (P) => tuya(P) && V(P).voz.patos < 26, titulo: 'Los patos se mudan', texto: 'Se han ido al Delta del Ebro sin dejar nota. Los cazadores, los fotógrafos y los que venden pan duro exigen explicaciones.', op: [
    { t: 'Plantar cañas e islotes (380)', e: { dinero: -380, lago: { patos: 16, agua: 3 } } }, { t: 'Poner patos de madera (40)', e: { dinero: -40, lago: { patos: -3, saler: 3 }, vecinos: 2 } }, { t: '«Ya volverán en vacaciones»', e: { lago: { patos: -4 }, europa: -4, vecinos: -3 } }] },
  { id: 'l_flamenco', de: 'hacienda', tipo: 'inventado', peso: 1.6, cuando: (P) => tuya(P) && P.anyo() >= 1995, titulo: 'Los turistas piden flamencos', texto: 'Han visto uno en un folleto y ahora los quieren en la barca de las seis. El del embarcadero propone pintar garzas. «Con cuidado», aclara.', op: [
    { t: 'Dejar tranquilas a las garzas', e: { lago: { patos: 7 }, dinero: 0 } }, { t: 'Cambiar la foto del folleto (20)', e: { dinero: -20, lago: { palmar: 3 } } }, { t: 'Contratar a un señor vestido de flamenco (60)', e: { dinero: -60, vecinos: 4, mod: ['El señor flamenco', 10, { turismo: 12 }] } }] },
  { id: 'l_vela', de: 'campo', tipo: 'basado', peso: 2, cuando: (P) => tuya(P) && V(P).voz.palmar > 48, titulo: 'Regata de vela latina', texto: 'Catarroja, Silla y El Palmar se juegan el honor en barcas de vela. El premio es una paella. La discusión sobre quién ganó dura hasta la regata siguiente.', op: [
    { t: 'Poner el premio (90)', e: { dinero: -90, sociedad: 6, lago: { palmar: 6, llauradors: 3 } } }, { t: 'Participar tú', e: { vecinos: 5, influencia: 3, lago: { palmar: 3 } } }] },
];

/** Efectos de los sucesos sobre el lago. */
export function aLago(P, e) { const A = P.albufera; for (const [k, v] of Object.entries(e)) if (k === 'agua') A.agua = lim(A.agua + v, 0, 100); else A.voz[k] = lim(A.voz[k] + v, 0, 100); cerrarAlbufera(P, false); }
