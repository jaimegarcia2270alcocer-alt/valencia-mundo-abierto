// Lo que merece un aviso. Cada uno dice qué pasa (con su cifra), qué ocurre si no haces nada y dónde se arregla. Si no cambia nada en la partida, no es un aviso.
import { marchaDe } from './sitios.js';
import { aforo, mercancia } from './puerto.js';
import { carga } from './trafico.js';
import { falta } from './riadas.js';
import { llega } from './redes.js';
import { ZONA } from './red.js';
import { activa, CLASES, llegadas } from './urgencias.js';
import { causaCalle } from './motivos.js';
import { PETICIONES } from './lucha.js';
import { parado, topeDeuda } from './tropiezos.js';
import { PLAZO, seAcerca } from './rumbo.js';
import { GRUPOS, LEYES, PARTIDOS } from './politica.js';
import { falta as quedaGolpe, golpe } from './cortes.js';

const N = (v) => Math.round(v).toLocaleString('es', { useGrouping: 'always' });
const dinero = (v) => (v >= 2000 ? `${N(v / 1000)} millones de pesetas` : `${N(v * 1000)} pts`);
const meses = (n) => (n === 1 ? '1 mes' : `${n} meses`);

/** Edificios a los que no llega bastante agua o luz. */
const sinLlegar = (P, k) => [...P.red.parcelas.values()].filter((p) => p.z && p.z !== ZONA.HUERTA && p.n && p.o !== 0 && llega(P, p, k) < 0.97);

/**
 * c: 'mal' grave, 'ojo' problema, 'idea' oportunidad. v: lo grave que es, para saber si empeora. ya: qué decir cuando se arregla.
 * vivos: los que ya se están viendo; a esos se les pide mejorar de verdad para irse, y así no parpadean.
 */
export function avisos(P, vivos = new Set()) {
  const a = [], S = P.suministro, pasa = (id, v, entra, sale) => v > (vivos.has(id) ? sale : entra), pon = (id, c, v, d) => a.push({ id, c, v, ...d });
  const debe = -P.dinero, tope = topeDeuda(P), quedan = P.saldo < -30 ? P.dinero / -P.saldo : 999;
  if (debe > 0) pon('deuda', 'mal', debe / tope, { pinta: 'dinero', titulo: 'Estás en números rojos', texto: `Debes ${dinero(debe)}${P.saldo < 0 ? ` y cada mes pierdes ${dinero(-P.saldo)}` : ', pero ya ganas algo cada mes'}.`, si: `Si la deuda llega a ${dinero(tope)}, intervienen la ciudad.`, ir: 'cuentas', boton: 'Ver las cuentas', ya: 'Ya no debes dinero.' });
  else if (pasa('gasto', -quedan, -14, -24)) pon('gasto', quedan < 5 ? 'mal' : 'ojo', 1 / Math.max(1, quedan), { pinta: 'dinero', titulo: 'Gastas más de lo que entra', texto: `Pierdes ${dinero(-P.saldo)} al mes. Te queda dinero para ${meses(Math.max(1, Math.round(quedan)))}.`, si: 'Después empezarás a deber.', ir: 'cuentas', boton: 'Ver las cuentas', ya: 'Las cuentas vuelven a cuadrar.' });
  if (!S.luz.da) pon('luz', 'ojo', 1, { pinta: 'luz', titulo: 'No hay luz', texto: 'Hace falta una central junto a una calle, algo apartada de las casas.', si: 'Sin luz nadie construye.', ir: 'luz', boton: 'Poner una central', ya: 'Ya hay luz.' });
  for (const [k, nombre, que] of [['luz', 'la luz', 'otra central'], ['agua', 'el agua', 'otro pozo o depósito']]) {
    if (!S[k].da) continue; const sin = sinLlegar(P, k), uso = S[k].pide / S[k].da, sobra = uso < 0.97, D = { pinta: k, ya: `Ya llega ${nombre} a todos.` };
    if (sin.length) pon(k, uso > 1.1 ? 'mal' : 'ojo', sin.length, { ...D, titulo: `${N(sin.length)} ${sin.length === 1 ? 'edificio' : 'edificios'} sin ${k === 'agua' ? 'agua' : 'luz'} suficiente`, texto: sobra ? `Hay de sobra, pero sus calles no están unidas a las que tienen ${k}. Únelas con una calle asfaltada.` : `Se pide un ${N(Math.max(1, (uso - 1) * 100))} % más de lo que hay. Añade ${que}.`, si: 'Allí se vive peor y no se construye nada nuevo.', ...(sobra ? { ir: 'sitio', en: sin[0].id, boton: 'Ver dónde' } : { ir: k, boton: `Añadir ${k}` }) });
    else if (pasa(k, uso, 0.97, 0.9)) pon(k, 'ojo', uso, { ...D, titulo: `Queda poca ${k}`, texto: `Ya se gasta el ${N(uso * 100)} % de ${nombre}. Añade ${que}.`, si: 'Se dejará de construir.', ir: k, boton: `Añadir ${k}` });
  }
  if (P.malos > 2) pon('madrid', 'mal', P.malos, { pinta: 'madrid', titulo: 'Madrid pierde la paciencia', texto: `Tu relación con Madrid es de ${N(P.madrid)} sobre 100.`, si: `En ${meses(10 - P.malos)} mandan un interventor y te quitan el mando un año.`, ir: 'gobierno', boton: 'Ver Gobierno', ya: 'Madrid se ha calmado.' });
  else if (P.quieto > 45) pon('quieto', P.quieto > 60 ? 'mal' : 'ojo', P.quieto, { pinta: 'madrid', titulo: 'La ciudad está parada', texto: 'Llevas mucho sin gastar puntos para que avance la historia.', si: P.regimen() === 'tecnocracia' ? 'Madrid te dará la mitad del dinero.' : 'La gente se cansa de esperar.', ir: 'avance', boton: 'Ver Avance', ya: 'La historia vuelve a moverse.' });
  if (pasa('parado', parado(P), 0.15, 0.05)) pon('parado', 'ojo', parado(P), { pinta: 'dinero', titulo: 'Dinero guardado de más', texto: `Tienes ${dinero(P.dinero)} sin usar. Gástalo en servicios u obras, o baja impuestos.`, si: P.regimen() === 'tecnocracia' ? 'Los vecinos se enfadan y Madrid se lleva una parte cada mes.' : 'Los vecinos se enfadan: pagan y no lo ven.', ir: 'impuestos', boton: 'Ver impuestos', ya: 'El dinero vuelve a moverse.' });
  const solares = pasa('casas', P.demanda.vivienda, 45, 25) && [...P.red.parcelas.values()].some((p) => p.z === ZONA.VIVIENDA && !p.n), sin = P.chabolas[0] + P.chabolas[1];
  if (pasa('chabolas', sin, Math.max(15, P.pob * 0.01), 8)) pon('chabolas', 'ojo', sin / Math.max(200, P.pob), { pinta: 'casas', titulo: 'Gente en chabolas', texto: `${N(sin)} personas no encuentran casa que puedan pagar.`, si: 'Los vecinos se enfadan y crecen los barrios de lata.', ir: 'zona', boton: 'Poner vivienda barata', ya: 'Ya casi nadie vive en chabolas.' });
  else if (pasa('casas', P.demanda.vivienda, 45, 25) && !solares) pon('casas', 'ojo', P.demanda.vivienda / 100, { pinta: 'casas', titulo: 'No queda suelo para casas', texto: P.cuenta.casas ? 'Hay familias que quieren venir y ni un solar libre.' : 'La sedera busca obreros y no hay ni una casa.', si: 'La ciudad deja de crecer y suben los alquileres.', ir: 'zona', boton: 'Pintar vivienda', ya: 'Vuelve a haber sitio para casas.' });
  if (pasa('atasco', P.trafico.atasco, 0.2, 0.14)) { const t = P.peorTramo(); pon('atasco', 'ojo', P.trafico.atasco, { pinta: 'trafico', titulo: 'Hay atascos', texto: `La gente pierde el ${N(P.trafico.atasco * 100)} % del viaje parada. ${t && carga(t) > 0.9 ? `Lo peor está en ${t.nombre || 'una calle sin nombre'}.` : 'Está repartido por toda la ciudad.'}`, si: 'Las tiendas y las fábricas venden menos.', ...(t ? { ir: 'atasco', boton: 'Ver dónde' } : { ir: 'trafico', boton: 'Ver tráfico' }), ya: 'El tráfico vuelve a moverse.' }); }
  for (const [k, C] of Object.entries(CLASES)) { const U = P.urgencias.c[k]; if (k === 'robo' || U.casos < 6 || !activa(P, k) || !pasa(`urge-${k}`, 1 - U.bien, 0.5, 0.35)) continue; const hay = llegadas(P, k).bases.length; pon(`urge-${k}`, 'ojo', 1 - U.bien, { pinta: 'corazon', titulo: k === 'fuego' ? 'Los bomberos llegan tarde' : 'Las ambulancias llegan tarde', texto: hay ? `Tardan ${N(U.media)} minutos de media y no deberían pasar de ${C.bien}. ${P.trafico.atasco > 0.2 ? 'El atasco tiene parte de culpa.' : 'Hay barrios demasiado lejos.'}` : `No hay ${k === 'fuego' ? 'ningún parque de bomberos' : 'de dónde salgan'}.`, si: k === 'fuego' ? 'Lo que arde tarda meses en reabrir.' : 'Los vecinos te apoyan menos.', ir: `falta-${k}`, boton: 'Ver dónde faltan', ya: 'Las urgencias vuelven a llegar a tiempo.' }); }
  const agua = falta(P); if (agua !== null && agua <= 8 && !P.crecida && !(P.rio.prot > 90)) { const ciego = P.rio.prot === null || P.rio.viejo; pon('riada', 'mal', 9 - agua, { pinta: 'rio', titulo: `Riada en ${meses(Math.max(1, agua))}`, texto: ciego ? 'No sabes por dónde entrará el agua. Un estudio te lo dice.' : `Hoy se salvaría el ${P.rio.prot} % de la ciudad.`, si: 'Lo que se inunde habrá que pagarlo.', ir: 'rio', boton: ciego ? 'Encargar el estudio' : 'Proteger la ciudad' }); }
  if (pasa('paro', P.paro, 13, 9)) pon('paro', 'ojo', P.paro / 100, { pinta: 'maletin', titulo: 'Mucha gente sin trabajo', texto: `El paro está en el ${N(P.paro)} %. Faltan talleres, tiendas o huerta.`, si: 'Habrá más enfado y más robos.', ir: 'zona', boton: 'Poner trabajo', ya: 'El paro ha bajado.' });
  const atras = P.retraso(); if (pasa('retraso', atras, 0.35, 0.25)) pon('retraso', 'ojo', atras, { pinta: 'gente', titulo: 'La ciudad crece despacio', texto: `Sois ${N(P.pob)} vecinos y a estas alturas se esperaban unos ${N(P.pob / (1 - Math.min(0.95, atras)))}.`, si: 'Vecinos y comercio te apoyan menos.', ir: 'zona', boton: 'Ver Zonas', ya: 'La ciudad crece a buen ritmo.' });
  for (const p of P.lucha.promesas) if (p.quedan <= 2) pon(`promesa-${p.que}`, 'mal', 1, { pinta: 'telegrama', titulo: 'Se acaba una promesa', texto: `Prometiste «${PETICIONES[p.que].nombre.toLowerCase()}». Toca ${PETICIONES[p.que].pide}.`, si: `En ${meses(Math.max(1, p.quedan))}, huelga.`, ir: 'promesa', boton: 'Ir a cumplirla' });
  const verdura = P.precios.hortaliza / P.base.hortaliza; if (P.capitulos.includes('compra') && pasa('comida', verdura, 1.3, 1.15) && P.despensa() < 0.5) pon('comida', 'ojo', verdura, { pinta: 'gente', titulo: 'La comida está cara', texto: `La verdura cuesta un ${N((verdura - 1) * 100)} % más de lo normal: casi toda viene de fuera.`, si: 'Cuesta más llegar a fin de mes.', ir: 'comarcas', boton: 'Traer comida de cerca', ya: 'La verdura vuelve a su precio.' });
  if (P.capitulos.includes('sindicatos') && pasa('calle', P.lucha.malestar, 52, 42)) { const m = causaCalle(P); pon('calle', P.lucha.malestar > 70 ? 'mal' : 'ojo', P.lucha.malestar / 100, { pinta: 'gente', titulo: 'La calle está enfadada', texto: `${m.dice}${m.pasa ? ' Se irá pasando si no hay más líos.' : ''}`, si: 'Habrá más huelgas y protestas.', ir: m.pasa ? 'vida' : m.ir, boton: m.pasa ? 'Ver el malestar' : 'Ir a la causa', ya: 'La calle se ha calmado.' }); }
  if (P.capitulos.includes('rumbo')) { const a = seAcerca(P)[0]; if (a && a.faltan <= 18 && pasa('viene', a.v, 60, 50)) { const m = a.por.filter((x) => x.v >= 5).sort((x, y) => y.v - x.v)[0]; pon('viene', 'ojo', a.v / 100, { pinta: 'telegrama', titulo: `Se acerca: ${a.nombre.toLowerCase()}`, texto: `La Zona no está preparada. Lo que más pesa: ${m.nombre.toLowerCase()}.`, si: a.golpe ? 'El golpe será más fuerte y durará más.' : 'Tendrás menos donde elegir.', ir: 'rumbo', boton: 'Ver qué arreglar', ya: 'La Zona está mejor preparada.' }); } }
  const E = P.cortes.empuja; if (E && E.fuerza > 55 && P.cortes.curso?.k !== E.k) { const q = quedaGolpe(P, E); pon('empuja', E.fuerza > 82 ? 'mal' : 'ojo', E.fuerza / 100, { pinta: 'telegrama', titulo: `${GRUPOS[E.g].nombre} se cansan de esperar`, texto: `Quieren «${LEYES[E.k].niveles[E.nivel].toLowerCase()}» en ${LEYES[E.k].nombre.toLowerCase()}.`, si: `En unos ${meses(q)}: ${golpe(E.g).nombre[0].toLowerCase()}${golpe(E.g).nombre.slice(1)}.`, ir: 'grupos', boton: 'Ver qué hacer' }); }
  if (P.rumbo.socio?.falla) { const q = PLAZO - P.rumbo.socio.falla; pon('socio', q <= 3 ? 'mal' : 'ojo', P.rumbo.socio.falla / PLAZO, { pinta: 'urna', titulo: 'Tu socio se enfada', texto: `No cumples lo que pactaste con ${PARTIDOS[P.rumbo.socio.k].nombre}.`, si: `En ${meses(q)} rompe el pacto.`, ir: 'rumbo', boton: 'Ver el pacto', ya: 'Tu socio está tranquilo.' }); }
  if (P.regimen() === 'transicion' && P.mes() >= 1976 * 12 + 8) { const e = P.encuesta().escanos, otro = Math.max(e.vecinos, e.comercio, e.huerta); if (e.tuyo <= otro) pon('votos', 'mal', (otro - e.tuyo) / 99, { pinta: 'gente', titulo: 'Hoy perderías las elecciones', texto: `Sacarías ${e.tuyo} escaños y el primero, ${otro}. Se vota en junio de 1977.`, si: 'Pasarías cuatro años en la oposición.', ir: 'gobierno', boton: 'Ver quién te apoya', ya: 'Vuelves a ir primero en las encuestas.' }); }
  const A = P.accesos; if (A?.salidas.length && P.capitulos.includes('puerto')) { // los caminos de fuera
    if (!A.salidas.some((q) => q.llega)) pon('salida', 'mal', 1, { pinta: 'calle', titulo: 'Ningún camión puede salir de la Zona', texto: 'Ninguna calle une tu ciudad con las carreteras de Madrid, Barcelona o Alicante.', si: 'No se vende nada fuera y todo lo que llega cuesta más.', ir: 'rutas', boton: 'Ver las salidas', ya: 'Los camiones vuelven a salir.' });
    else { const q = A.salidas.filter((x) => x.llega).sort((x, y) => y.lleno - x.lleno)[0]; if (q.camiones > 40 && pasa('salida', q.lleno, 1.05, 0.9)) pon('salida', 'ojo', q.lleno, { pinta: 'calle', titulo: `${q.nombre} atascada`, texto: `Por ahí pasan ${N(q.camiones)} camiones al día hacia ${q.lleva} y la calle va al ${N(q.lleno * 100)} %.`, si: 'Mandar cada tonelada sale más caro.', ir: 'rutas', boton: 'Ver las salidas', ya: 'La salida vuelve a ir bien.' }); }
    const F = aforo(P), t = mercancia(P);
    if (F.frena === 'puerta') { if (P.dinero >= 350) pon('puerto', 'idea', 1, { pinta: 'barco', titulo: 'El puerto sigue cerrado', texto: 'Los muelles ya están hechos. Falta pagar la puerta de camiones.', ir: 'puerto', boton: 'Ver el puerto' }); }
    else if (!A.puerto.llega) pon('puerto', 'mal', 1, { pinta: 'barco', titulo: 'El puerto se ha quedado sin camino', texto: 'Ninguna calle une tu ciudad con la puerta de camiones.', si: 'Los barcos se van vacíos.', ir: 'puerto', boton: 'Ver el puerto', ya: 'Los camiones vuelven a entrar en el puerto.' });
    else if (t > 300 && pasa('puerto', F.uso, 0.95, 0.85)) pon('puerto', 'ojo', F.uso, { pinta: 'barco', titulo: F.frena === 'via' ? 'El camino al puerto no da más' : 'El puerto está lleno', texto: F.frena === 'via' ? `Pasan ${N(t)} toneladas al mes y por esa carretera no caben más.` : `Mueve ${N(t)} toneladas al mes, casi todo lo que puede${F.frena === 'sitio' ? ', y ya no hay dónde guardarlas' : ''}.`, si: 'Lo que no cabe se va por carretera, más caro.', ir: 'puerto', boton: 'Ver el puerto', ya: 'El puerto vuelve a tener sitio.' });
  }
  for (const [k, pinta, n, cierra] of [['aeropuerto', 'avion', 'El aeropuerto', 'Los aviones vuelven a tener a quién llevar.'], ['trengrau', 'tren', 'La estación', 'Los trenes vuelven a cargar.']]) if (P.sitios[k] && P.hechos.includes(k)) { // lo que ha colocado quien juega
    const M = marchaDe(P, k); if (!M.llega) pon(`sitio-${k}`, 'mal', 1, { pinta, titulo: `${n} no tiene carretera`, texto: 'Ninguna calle de tu ciudad llega hasta su entrada.', si: 'Está hecho y pagado, pero no da nada.', ir: 'rutas', boton: 'Ver los accesos', ya: cierra });
    else if (M.hay < M.pide) pon(`sitio-${k}`, 'idea', 1 - M.v, { pinta, titulo: `${n} funciona al ${N(M.v * 100)} %`, texto: `La plantilla no tiene dónde aparcar: hay ${N(M.hay)} plazas y hacen falta ${N(M.pide)}.`, ir: 'rutas', boton: 'Poner aparcamiento' });
  }
  if (P.capitulos.includes('mejoras')) { const f = [...P.red.parcelas.values()].filter((p) => p.z === ZONA.TALLER && p.n), v = f.filter((p) => p.at > 1).length; if (v > 5 && pasa('viejas', v / f.length, 0.35, 0.2)) pon('viejas', 'ojo', v / f.length, { pinta: 'maletin', titulo: 'Fábricas anticuadas', texto: `${N(v)} de tus ${N(f.length)} fábricas usan máquinas viejas.`, si: 'Producen menos y pagan menos impuestos.', ir: 'mejoras', boton: 'Modernizar una', ya: 'Las fábricas están al día.' }); }
  if (P.abierto('politica') && !Object.keys(P.gabinete).length && !P.atadas()) pon('ministros', 'idea', 1, { pinta: 'madrid', titulo: 'Puedes nombrar ministros', texto: 'Cada uno da una ventaja y te aconseja. Aunque sea tu primo.', ir: 'gobierno', boton: 'Elegir' });
  if (P.abierto('fiestas') && !P.pegaFiesta('fallas')) pon('fallas', 'idea', 1, { pinta: 'gente', titulo: 'Quieren plantar una falla', texto: 'Ya puedes dar permiso. Trae visitantes y alegría.', ir: 'fiestas', boton: 'Ver Fiestas' });
  if (P.abierto('proyectos') && !P.enCurso && P.puntos.desarrollo > 35) pon('proyecto', 'idea', 1, { pinta: 'avance', titulo: 'Puedes empezar un proyecto', texto: `Tienes ${N(P.puntos.desarrollo)} puntos de desarrollo.`, ir: 'proyectos', boton: 'Elegir proyecto' });
  return a;
}

const ORDEN = { mal: 0, ojo: 1, idea: 2 }, ESPERA = { mal: 0, ojo: 3, idea: 6 }, A_LA_VEZ = 3;
/** El tablón: decide cuáles se enseñan. Pocos, los más graves primero, y sin repetir lo que ya has dicho que sabes. */
export class Tablon {
  constructor() { this.desde = new Map(); this.vistos = new Map(); }

  /** Devuelve { lista, hecho }: lo que hay que enseñar y, si algo se acaba de arreglar, la frase que lo cuenta. */
  mira(P) {
    const s = P.semana, ya = P.callados, todos = avisos(P, new Set(this.desde.keys())), hay = new Set(todos.map((a) => a.id)); let hecho = null;
    for (const id of [...this.desde.keys()]) if (!hay.has(id)) { const v = this.vistos.get(id); if (v?.ya && !ya[id] && s - v.semana >= 4) hecho = v.ya; this.desde.delete(id); this.vistos.delete(id); }
    for (const id in ya) if (!hay.has(id) && s - ya[id][1] > 8) delete ya[id];
    for (const a of todos) {
      if (!this.desde.has(a.id)) this.desde.set(a.id, s);
      if (ya[a.id] && (a.v > ya[a.id][0] * 1.25 || s - ya[a.id][1] > 96 || (a.c === 'mal' && ya[a.id][2] !== 'mal'))) delete ya[a.id]; // ha empeorado o han pasado dos años: vuelve a decirse
    }
    let l = todos.filter((a) => !ya[a.id] && (this.vistos.has(a.id) || s - this.desde.get(a.id) >= ESPERA[a.c])).sort((x, y) => ORDEN[x.c] - ORDEN[y.c]);
    if (l.some((a) => a.c !== 'idea')) l = l.filter((a) => a.c !== 'idea'); else l = l.slice(0, 1); l = l.slice(0, A_LA_VEZ);
    for (const a of l) { if (!this.vistos.has(a.id)) this.vistos.set(a.id, { semana: s }); const v = this.vistos.get(a.id); v.ya = a.ya; if (a.c === 'idea' && s - v.semana > 8) this.calla(P, a); } // una idea se dice una vez, no se insiste
    return { lista: l.filter((a) => !ya[a.id]), hecho };
  }

  calla(P, a) { P.callados[a.id] = [a.v, P.semana, a.c]; }
}
