// La Politécnica como motor de la ciudad: investigadores que hay que atraer y pagar, y técnicas que abren edificios o mejoran lo que ya hay.
import { SERVICIOS } from './economia.js';

const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
export const SUELDOS = [['Con beca', 2.4, 0.55, 'Barato. Los mejores se van a Boston.'], ['Normal', 4, 1, 'Pueden pagar un piso. Sin terraza.'], ['Como fuera', 7, 1.6, 'Viene gente de medio mundo.']]; // nombre, miles al mes por persona, lo que atrae
export const RAMAS = [['Energía', 0, 3], ['Agua y campo', 3, 1], ['La ciudad', 4, 2], ['Industria', 6, 1], ['Puerto', 7, 1], ['Salud', 8, 1]];
/** trabajo: meses de investigador que hacen falta. */
export const TECNICAS = {
  alta: { col: 0, fila: 0, icono: 'luz', nombre: 'Alta tensión', desde: 1970, trabajo: 160, dinero: 900, puntos: 14, efecto: 'Por los postes de la red nacional pasa diez veces más luz: de 6.000 a 60.000 kW, para comprar o para vender.', real: 'España unió sus líneas en una sola red a lo largo del siglo XX.' },
  nuclear: { col: 0, fila: 1, pide: ['alta'], icono: 'engrane', nombre: 'Energía nuclear', desde: 1973, trabajo: 620, dinero: 5200, puntos: 34, abre: ['nuclear'], efecto: 'Permite construir una central nuclear. Muchísima luz para vender, y mucha gente en contra.', real: 'La central de Cofrentes, en la provincia de Valencia, se conectó a la red en octubre de 1984.' },
  fusion: { col: 0, fila: 4, pide: ['nuclear', 'baterias'], icono: 'falla', nombre: 'Fusión', desde: 2046, trabajo: 9000, dinero: 90000, puntos: 90, abre: ['fusion'], efecto: 'El sol, pero en un polígono. Permite construir la central de fusión.', real: 'Inventado: en 2026 nadie vende todavía luz hecha así.' },
  solar: { col: 1, fila: 0, icono: 'naranja', nombre: 'Placas solares', desde: 1986, trabajo: 420, dinero: 2600, puntos: 22, abre: ['solar'], efecto: 'Permite construir placas solares. Cuanto antes las investigues, antes que nadie las tienes.', real: 'Las grandes huertas solares llegaron a España hacia 2007, empujadas por las primas.' },
  termosolar: { col: 1, fila: 1, pide: ['solar'], icono: 'falla', nombre: 'Torre solar', desde: 2000, trabajo: 1100, dinero: 8200, puntos: 34, abre: ['termosolar'], efecto: 'Espejos y sal caliente: luz también de noche.', real: 'La primera torre solar comercial de Europa, la PS10, se inauguró en Sevilla en 2007.' },
  tejados: { col: 1, fila: 2, pide: ['solar'], icono: 'casas', nombre: 'Placas en los tejados', desde: 2015, trabajo: 1500, dinero: 12000, puntos: 38, m: { gastoLuz: 0.76 }, g: { vecinos: 7 }, efecto: 'Cada edificio hace parte de su luz: la ciudad gasta un 24 % menos.', real: 'El autoconsumo se disparó en España tras quitarse en 2018 el llamado «impuesto al sol».' },
  eolica: { col: 2, fila: 0, icono: 'abanico', nombre: 'Molinos de viento', desde: 1984, trabajo: 460, dinero: 2800, puntos: 22, abre: ['molino'], efecto: 'Permite construir aerogeneradores.', real: 'El primer parque eólico de España se montó en Girona en 1984.' },
  eolicamar: { col: 2, fila: 1, pide: ['eolica'], icono: 'barco', nombre: 'Molinos en el mar', desde: 2012, trabajo: 1900, dinero: 14000, puntos: 42, abre: ['marina'], efecto: 'Permite plantar molinos frente a la costa, donde el viento no falla tanto.', real: 'El primer parque eólico marino del mundo fue danés, en 1991.' },
  baterias: { col: 1, fila: 3, pide: ['tejados', 'eolicamar'], icono: 'luz', nombre: 'Baterías gigantes', desde: 2021, trabajo: 2600, dinero: 24000, puntos: 46, m: { baterias: 1 }, efecto: 'Sol y viento se guardan: tus renovables dan siempre casi el máximo.', real: 'Cerca de Valencia, en Sagunt, se levanta una fábrica de baterías anunciada en 2022.' },
  goteo: { col: 3, fila: 0, icono: 'agua', nombre: 'Riego por goteo', desde: 1975, trabajo: 220, dinero: 1100, puntos: 14, m: { cosecha: 1.14, gastoAgua: 0.94 }, g: { huerta: 5 }, efecto: 'Cosechas un 14 % mejores con menos agua.', real: 'El riego por goteo se extendió por los campos valencianos desde finales de los 70.' },
  reutilizar: { col: 3, fila: 1, pide: ['goteo'], icono: 'agua', nombre: 'Limpiar el agua usada', desde: 1980, trabajo: 420, dinero: 2200, puntos: 20, abre: ['depuradora'], m: { calidad: 1 }, efecto: 'Permite construir la planta de agua reutilizada. Y la playa huele a playa.', real: 'Las grandes depuradoras de Valencia se hicieron en los años 80 y 90.' },
  membranas: { col: 3, fila: 2, pide: ['reutilizar'], icono: 'playa', nombre: 'Membranas', desde: 1993, trabajo: 900, dinero: 6400, puntos: 30, abre: ['desaladora'], efecto: 'Permite sacar agua dulce del mar.', real: 'La desaladora de Sagunt se terminó a comienzos de los años 2010 y pasó años sin apenas uso.' },
  semilla: { col: 3, fila: 3, pide: ['membranas'], icono: 'arbol', nombre: 'Huerta de precisión', desde: 2018, trabajo: 1900, dinero: 13000, puntos: 36, m: { cosecha: 1.2, gastoAgua: 0.9 }, g: { huerta: 8 }, efecto: 'Sensores entre las chufas: un 20 % más de cosecha.', real: 'Inspirado en proyectos reales de la UPV con drones y sensores en el campo.' },
  aviso: { col: 4, fila: 0, icono: 'rio', nombre: 'Avisar de la riada', desde: 1976, trabajo: 300, dinero: 1700, puntos: 18, m: { aviso: 1 }, g: { vecinos: 5 }, efecto: 'Sensores en los barrancos: cuando viene el agua hay tiempo, y los daños bajan un tercio.', real: 'El sistema automático SAIH del Júcar empezó a funcionar a finales de los 80, tras la riada de 1982.' },
  semaforos: { col: 5, fila: 0, icono: 'trafico', nombre: 'Semáforos que se hablan', desde: 1983, trabajo: 380, dinero: 2300, puntos: 20, m: { coches: 0.92 }, efecto: 'Un centro de control reparte el tráfico: es como si hubiera un 8 % menos de coches.', real: 'Valencia controla sus semáforos desde una sala central desde hace décadas.' },
  internet: { col: 5, fila: 1, pide: ['semaforos'], icono: 'mundo', nombre: 'Internet', desde: 1994, trabajo: 820, dinero: 5200, puntos: 28, abre: ['datos'], m: { ventas: 1.04 }, efecto: 'Los comercios venden más y puedes construir centros de datos.', real: 'Las universidades españolas se conectaron entre sí con RedIRIS desde 1988.' },
  fibra: { col: 5, fila: 2, pide: ['internet'], icono: 'tele', nombre: 'Fibra en cada casa', desde: 2006, trabajo: 1300, dinero: 9500, puntos: 32, m: { teletrabajo: 1.7, demandaO: 14 }, efecto: 'El teletrabajo llega antes y a más gente. Vienen más oficinas.', real: 'España es uno de los países de Europa con más fibra hasta las casas.' },
  electrico: { col: 4, fila: 3, pide: ['aviso'], icono: 'bus', nombre: 'Coche eléctrico', desde: 2016, trabajo: 2100, dinero: 15000, puntos: 38, m: { humo: 0.8, ruido: 0.72, gastoLuz: 1.06 }, efecto: 'Calles más calladas y aire más limpio. Se gasta un poco más de luz.', real: 'La fábrica de coches de Almussafes hace modelos con motor eléctrico.' },
  ia: { col: 5, fila: 3, pide: ['fibra'], icono: 'engrane', nombre: 'Máquinas que piensan', desde: 2023, trabajo: 3000, dinero: 26000, puntos: 48, m: { ciencia: 1.35, fabrica: 1.06, empleo: 0.97 }, efecto: 'Se investiga un 35 % más deprisa y las fábricas rinden más. Con algo menos de gente.', real: 'Desde 2023 está en todas las conversaciones.' },
  gemelo: { col: 4, fila: 4, pide: ['ia', 'electrico'], icono: 'mapa', nombre: 'Una ciudad de mentira', desde: 2029, trabajo: 4200, dinero: 38000, puntos: 54, m: { obras: 1.2, coches: 0.9, calidad: 2 }, efecto: 'Un gemelo digital: se prueba todo antes de hacerlo. Obras más rápidas y menos coches.', real: 'Inventado en el juego, aunque ya hay ciudades que lo intentan.' },
  diseno: { col: 6, fila: 0, icono: 'silla', nombre: 'Diseño industrial', desde: 1972, trabajo: 240, dinero: 1200, puntos: 14, m: { mundo_mueble: 1.14 }, efecto: 'Los muebles se venden un 14 % más caros: ahora tienen nombre italiano.', real: 'Valencia fue Capital Mundial del Diseño en 2022.' },
  robots: { col: 6, fila: 1, pide: ['diseno'], icono: 'grua', nombre: 'Robots en la fábrica', desde: 1982, trabajo: 560, dinero: 3400, puntos: 24, m: { fabrica: 1.12, empleo: 0.96 }, g: { empresa: 8, vecinos: -4 }, efecto: 'Las fábricas producen un 12 % más, con menos gente.', real: 'La automoción llenó Almussafes de robots desde los 80.' },
  chips: { col: 6, fila: 2, pide: ['robots'], icono: 'pib', nombre: 'Microelectrónica', desde: 1996, trabajo: 1200, dinero: 8800, puntos: 32, m: { demandaT: 9, fabrica: 1.05 }, efecto: 'Llegan empresas que hacen cosas muy pequeñas y muy caras.', real: 'La UPV tiene uno de los centros punteros de Europa en chips de luz.' },
  satelite: { col: 6, fila: 3, pide: ['chips'], icono: 'avion', nombre: 'Un satélite propio', desde: 2017, trabajo: 2300, dinero: 17000, puntos: 44, m: { turismo: 30, llegadas: 1.05 }, g: { vecinos: 9, empresa: 6 }, efecto: 'Es pequeño, pero es nuestro. Pone la ciudad en el mapa.', real: 'La UPV ha puesto en órbita un pequeño satélite propio, EstigiaSat.' },
  contenedores: { col: 7, fila: 0, icono: 'barco', nombre: 'Contenedores', desde: 1971, trabajo: 220, dinero: 1500, puntos: 16, m: { puerto: 1.35, camiones: 1.06 }, efecto: 'Todo en cajas iguales: el puerto ingresa un 35 % más.', real: 'El contenedor cambió los puertos del mundo entre los años 60 y 80.' },
  gruas: { col: 7, fila: 1, pide: ['contenedores'], icono: 'grua', nombre: 'Grúas gigantes', desde: 1987, trabajo: 640, dinero: 4600, puntos: 26, m: { puerto: 1.35, demandaT: 4 }, efecto: 'Caben los barcos más grandes del Mediterráneo.', real: 'El puerto de Valencia es uno de los que más contenedores mueve del Mediterráneo.' },
  puertosolo: { col: 7, fila: 2, pide: ['gruas'], icono: 'barco', nombre: 'Un puerto que se conduce solo', desde: 2016, trabajo: 2000, dinero: 16000, puntos: 40, m: { puerto: 1.4, camiones: 0.88, empleo: 0.98 }, efecto: 'Grúas y camiones sin nadie dentro. Más barcos y menos colas.', real: 'Rotterdam y otros puertos ya tienen terminales así.' },
  trasplantes: { col: 8, fila: 0, icono: 'corazon', nombre: 'Cirugía de trasplantes', desde: 1978, trabajo: 420, dinero: 2700, puntos: 22, abre: ['universitario'], efecto: 'Permite construir el hospital universitario.', real: 'España es desde 1992 el país del mundo con más donantes de órganos por habitante.' },
  genes: { col: 8, fila: 1, pide: ['trasplantes'], icono: 'corazon', nombre: 'Biomedicina', desde: 1999, trabajo: 1200, dinero: 8600, puntos: 32, m: { calidad: 2, demandaT: 5 }, efecto: 'Se vive más y mejor, y nacen laboratorios.', real: 'Inspirado en los centros de investigación biomédica valencianos.' },
  telemedicina: { col: 8, fila: 2, pide: ['genes', 'internet'], icono: 'tele', nombre: 'El médico en casa', desde: 2014, trabajo: 1700, dinero: 11500, puntos: 34, m: { calidad: 3, servicios: 0.92 }, efecto: 'Barrios más tranquilos y un 8 % menos de gasto en servicios.', real: 'La receta electrónica y la consulta a distancia se extendieron en España en los 2010.' },
};
const abrePor = Object.fromEntries(Object.entries(TECNICAS).flatMap(([id, t]) => (t.abre ?? []).map((k) => [k, id])));
/** Técnica que hay que investigar para un edificio, si la hay. */
export const tecnicaDe = (k) => abrePor[k];

export const nuevaCiencia = () => ({ hechas: [], curso: null, llevo: 0, sueldo: 1, gente: 0, fama: 0 });
export const plazas = (P) => { let n = 0; for (const [sv, k] of Object.entries(P.sedes)) n += (sv === 'politecnica' ? 40 : SERVICIOS[sv].ciencia ?? 0) * k; return P.sedes.politecnica ? n : 0; };
export const titulados = (P) => P.cuenta.gente?.[2] ?? 0;
/** Cuánta gente querría investigar aquí: manda el sueldo, los titulados que hay, cómo se vive y la fama ganada. */
export const quieren = (P) => titulados(P) * 0.055 * SUELDOS[P.ciencia.sueldo][2] * limitar(P.calidad / 52, 0.5, 1.4) * limitar(1.5 - P.alquiler * 0.45, 0.55, 1.15) + P.ciencia.hechas.length * 1.6 * SUELDOS[P.ciencia.sueldo][2];
export const ritmo = (P) => P.ciencia.gente * P.mod('ciencia', 1);
export const nomina = (P) => P.ciencia.gente * SUELDOS[P.ciencia.sueldo][1] * (1 + (P.anyo() - 1970) * 0.012);
export const meses = (P, id) => Math.ceil((TECNICAS[id].trabajo - (P.ciencia.curso === id ? P.ciencia.llevo : 0)) / Math.max(1, ritmo(P)));

export function pegaTecnica(P, id) {
  const T = TECNICAS[id], C = P.ciencia; if (!T) return 'No existe';
  if (C.hechas.includes(id)) return 'Ya está'; if (C.curso === id) return 'En marcha';
  if (!P.sedes.politecnica) return 'Antes, la Escuela Politécnica'; if (P.anyo() < T.desde && !P.libre) return `Desde ${T.desde}`;
  const f = (T.pide ?? []).find((q) => !C.hechas.includes(q)); if (f) return `Antes: ${TECNICAS[f].nombre}`;
  if (C.curso) return 'Ya hay una en marcha'; if (C.gente < 3) return 'Faltan investigadores';
  return P.dinero < T.dinero ? 'No hay dinero' : P.puntos.desarrollo < T.puntos ? 'Faltan puntos de desarrollo' : '';
}
export function investigar(P, id) { const no = pegaTecnica(P, id); if (no) return no; const T = TECNICAS[id]; P.dinero -= T.dinero; P.gastar('desarrollo', T.puntos); P.ciencia.curso = id; P.ciencia.llevo = 0; return ''; }

/** Fin de mes en los laboratorios. */
export function cerrarCiencia(P) {
  const C = P.ciencia; if (!P.sedes.politecnica) { C.gente *= 0.9; return; }
  const meta = Math.min(plazas(P), quieren(P)); C.gente = Math.max(0, C.gente + (meta - C.gente) * (meta > C.gente ? 0.09 : 0.05));
  if (!C.curso) return; C.llevo += ritmo(P); const T = TECNICAS[C.curso]; if (C.llevo < T.trabajo) return;
  const id = C.curso; C.hechas.push(id); C.curso = null; C.llevo = 0; if (T.g) P.efecto(T.g);
  P.diario.unshift({ mes: P.mes(), titulo: `La Politécnica lo consigue: ${T.nombre.toLowerCase()}`, tipo: 'proyecto' }); P.noticia(`La Politécnica lo consigue: ${T.nombre.toLowerCase()}`, T.efecto, 'empresa', 8); P.nota = `Investigado: ${T.nombre}. ${T.efecto}`; (P.inventos ??= []).push(id); P.calcularBarrios();
}

/** Partidas de antes de que hubiera ciencia: lo que ya se podía construir se da por investigado. */
export function ponerAlDia(P, viejos) {
  const y = P.anyo(), si = (id) => { if (!P.ciencia.hechas.includes(id)) { for (const q of TECNICAS[id].pide ?? []) si(q); P.ciencia.hechas.push(id); } };
  for (const [sv, logro, desde] of viejos) if ((P.logros.includes(logro) && y >= desde) || P.sedes?.[sv]) si(tecnicaDe(sv));
}
