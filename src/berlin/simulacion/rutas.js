// El comercio con el resto del mundo: contratos con otras ciudades, que duran, se rompen y a veces piden cosas raras. Los contratos y los encargos son inventados.
import { cuando } from './tiempo.js';
import { aviso, gana, gasta, noticia, ponDecision, talla } from './partida.js';
import { decidir } from './rival.js';

const c = cuando, lim = (v, a, b) => Math.max(a, Math.min(b, v)), uno = (t, e, o = {}) => ({ t, e, ...o });
export const ABREN = c(1949, 10), DURA = 36;
/** da y toma: lo que se manda y lo que llega. e: por mes. pide: [edificio, cuántos]. */
export const RUTAS = [
  { id: 'francfort', lado: 0, a: ABREN, n: 'Fráncfort', da: 'Bombillas y motores', toma: 'Dinero alemán y puntual', e: { din: 1.1, mat: -0.35 }, pide: ['industria', 1], t: 'Pagan a treinta días. A veintinueve ya preguntan si ha llegado.' },
  { id: 'milan', lado: 0, a: c(1952), n: 'Milán', da: 'Máquinas de hilar', toma: 'Naranjas y zapatos', e: { din: 0.5, com: 0.05, mat: -0.35, ani: 1 }, pide: ['industria', 2], t: 'Las naranjas llegan envueltas en papel de seda. Los niños guardan el papel.' },
  { id: 'nuevayork', lado: 0, a: c(1953), n: 'Nueva York', da: 'Aparatos y vestidos', toma: 'Dólares', e: { din: 2, mat: -0.6, pat: 0.05 }, pide: ['industria', 4], t: 'Lo compran por ser de Berlín. En la etiqueta, Berlín va más grande que la talla.' },
  { id: 'paris', lado: 0, a: c(1955), n: 'París', da: 'Aparatos eléctricos', toma: 'Moda y vino', e: { din: 0.9, conf: 1.5, ani: 1, mat: -0.4 }, pide: ['comercio', 4], t: 'El vino llega bien. La moda llega dos años tarde y aquí parece de mañana.' },
  { id: 'estocolmo', lado: 0, a: c(1957), n: 'Estocolmo', da: 'Turbinas', toma: 'Madera y muebles por montar', e: { mat: 1.1, din: -0.2 }, pide: ['industria', 4], t: 'Falta un tornillo por caja. Es el mismo tornillo en todas.' },
  { id: 'teheran', lado: 0, a: c(1960), n: 'Teherán', da: 'Centrales de teléfono', toma: 'Gasóleo', e: { din: 1.4, car: 9, lib: -1, mat: -0.6 }, pide: ['oficinas', 3], t: 'Los teléfonos funcionan. Alguien escucha para comprobarlo.' },
  { id: 'tokio', lado: 0, a: c(1970), n: 'Tokio', da: 'Películas de culto y óptica', toma: 'Radios del tamaño de una radio pequeña', e: { din: 1.8, conf: 1.5, inv: -0.04, mat: -0.4 }, pide: ['oficinas', 6], t: 'Sus radios caben en un bolsillo. Las nuestras caben en un salón, si se saca el sofá.' },
  { id: 'varsovia', lado: 1, a: ABREN, n: 'Varsovia', da: 'Máquinas', toma: 'Carbón', e: { car: 16, mat: -0.35 }, pide: ['veb', 1], t: 'El carbón llega con un saludo fraternal por vagón. El saludo pesa y se cobra.' },
  { id: 'praga', lado: 1, a: c(1951), n: 'Praga', da: 'Lentes y papel', toma: 'Zapatos y cerveza', e: { ani: 2, com: 0.03, mat: -0.3, din: 0.1 }, pide: ['veb', 1], t: 'La cerveza se acaba en la aduana. Los aduaneros la analizan a fondo.' },
  { id: 'budapest', lado: 1, a: c(1955), n: 'Budapest', da: 'Locomotoras pequeñas', toma: 'Autobuses y pimentón', e: { prd: 0.005, ani: 1, mat: -0.4 }, pide: ['veb', 2], t: 'Los autobuses son buenos. El pimentón ha llegado antes y ha teñido los autobuses.' },
  { id: 'viena', lado: 1, a: c(1956), n: 'Viena', da: 'Porcelana y pianos', toma: 'Divisas', e: { din: 0.8, mat: -0.5, pat: -0.06 }, pide: ['veb', 3], t: 'Viena compra a los dos bandos y vende a los dos. Lo llama neutralidad y lo sirve con nata.' },
  { id: 'habana', lado: 1, a: c(1963), n: 'La Habana', da: 'Tractores', toma: 'Azúcar y naranjas', e: { com: 0.07, ani: 1, pat: 0.06, mat: -0.5 }, pide: ['veb', 3], t: 'Las naranjas son verdes y no se dejan pelar. El cartel dice que son excelentes para zumo.' },
  { id: 'cairo', lado: 1, a: c(1965), n: 'El Cairo', da: 'Imprentas', toma: 'Algodón', e: { ani: 1.5, din: 0.35, mat: -0.45 }, pide: ['veb', 4], t: 'Hay camisas de algodón para todos. Todas de la talla cuarenta y uno.' },
  { id: 'leipzig', lado: 1, a: c(1950), n: 'La feria de Leipzig', da: 'Una caseta con azafata', toma: 'Compradores de todas partes', e: { din: 0.45, lib: 1.5, mat: -0.25 }, pide: ['veb', 2], t: 'Dos veces al año vienen señores del Oeste a mirar tornos. Uno compró un torno.' },
];
export const ruta = (id) => RUTAS.find((q) => q.id === id), maximo = (P) => (P.mes < c(1956) ? 1 : P.mes < c(1968) ? 2 : 3);
export const rutasDe = (P, l) => (P.unida || P.mes < ABREN ? [] : RUTAS.filter((q) => q.lado === l.k && P.mes >= q.a));
const R = (l) => (l.rut ??= { con: {}, fama: 30, sig: 0, vio: {}, no: {} });
export const comercio = R;
export function noRuta(P, l, id) {
  const q = ruta(id), r = R(l); if (!rutasDe(P, l).includes(q)) return 'Todavía no compran nada de aquí.'; if (r.con[id]) return ''; if (l.k === 0 && P.bloqueo) return 'No sale ni un tren. Los contratos tampoco.';
  if (r.no[id] > P.mes) return `Siguen ofendidos. Pruebe dentro de ${Math.ceil(r.no[id] - P.mes)} meses.`; if (Object.keys(r.con).length >= maximo(P)) return `Hay secretaria para ${maximo(P) === 1 ? 'un contrato' : `${maximo(P)} contratos`} a la vez. Deje uno antes.`;
  return ''; }
export const leFalta = (P, l, id) => { const [k, n] = ruta(id).pide; return Math.max(0, n - (P.A[l.k].n[k] ?? 0)); };
/** Cuánto rinde ahora un contrato: la fama ayuda y la tensión estorba. */
export const rinde = (P, l) => lim(0.75 + R(l).fama / 160 - Math.max(0, P.ten - 45) / 90, 0.35, 1.4) * (l.k === 0 && P.bloqueo ? 0.2 : 1);
export function firmaRuta(P, l, id) { const no = noRuta(P, l, id); if (no) return no; if (leFalta(P, l, id)) return 'Nos falta con qué fabricarlo.'; const r = R(l); r.con[id] = P.mes; if (l.k === P.lado) aviso(P, 'bien', ruta(id).t); if (Object.keys(r.vio).length === 0 && !r.uno) { r.uno = 1; r.sig = P.mes + 7; noticia(P, l.k, `Primer contrato con ${ruta(id).n}. ${ruta(id).t}`, 'inventado', 2, { titulo: 'La ciudad vende fuera' }); } return ''; }
export function rompeRuta(P, l, id) { const r = R(l); if (!r.con[id]) return ''; const antes = P.mes - r.con[id] < DURA; delete r.con[id]; if (antes) { r.fama = lim(r.fama - 12, 0, 100); r.no[id] = P.mes + 24; } return ''; }
/** Lo que nota la ciudad mes a mes y no es dinero ni género. */
export const deRutas = (l, k) => { let s = 0; for (const id in l.rut?.con ?? {}) if (['ani', 'conf', 'lib', 'inv'].includes(k)) s += ruta(id).e[k] ?? 0; return s; };
/** Encargos raros. {c}: la ciudad que lo pide. */
export const ENCARGOS = [
  { id: 'doble', titulo: 'El doble para Navidad', texto: '{c} quiere el doble y lo quiere antes de Navidad. La fábrica dice que puede hacer el doble o hacerlo antes.', op: [uno('El doble', { mat: -9, din: 8, ani: -2 }, { d: 'Ha llegado el doble el siete de enero. Lo han vendido como adelanto del año siguiente.' }), uno('Antes', { din: 3, conf: 2, pat: 1 }), uno('Mandar cajas vacías con lazo', { din: 7, fama: -14 }, { d: 'Han devuelto las cajas. Se han quedado los lazos.' })] },
  { id: 'enchufe', titulo: 'El enchufe no entra', texto: 'En {c} los agujeros de la pared son de otra forma. Tienen tres mil aparatos y ningún sitio donde meterlos.', op: [uno('Mandar tres mil clavijas', { mat: -4, din: -2, fama: 9 }), uno('Mandar a un electricista', { din: -1, fama: 5, ani: 1 }, { d: 'Se ha casado allí. Las clavijas, a medias.' }), uno('Explicar que la pared está mal', { fama: -9, ani: 2 })] },
  { id: 'delegacion', titulo: 'Viene una delegación', texto: 'Ocho señores de {c} quieren ver la fábrica, comer y no comprar nada delante de los demás.', op: [uno('Enseñarles la fábrica', { fama: 6, mat: -3 }), uno('Enseñarles la comida', { com: -12, fama: 9, ani: -1 }, { d: 'Han firmado en la servilleta. El departamento jurídico la ha lavado.' }), uno('Enseñarles la fábrica de otro', { fama: 7, hilos: 0.5, pufo: 2 }, { n: 'Está más limpia.' })] },
  { id: 'muestra', titulo: 'Falta la caja de muestras', texto: 'La caja que iba a {c} ha dado la vuelta a Europa. Ha vuelto con nueve sellos y un gato.', op: [uno('Mandarla otra vez', { fama: 3, din: -1 }, { d: 'El gato ha ido también. En la aduana ya lo saludan.' }), uno('Quedarse el gato', { ani: 3 }), uno('Reclamar a las nueve aduanas', { fama: 5, pufo: 1, ani: -1 })] },
  { id: 'traduccion', titulo: 'Un manual mal traducido', texto: 'El manual que se mandó a {c} dice «introduzca la mano» donde debía decir «no». Nadie se ha hecho daño: nadie lee los manuales.', op: [uno('Imprimirlo de nuevo', { mat: -3, fama: 6 }), uno('Mandar una pegatina que diga «no»', { fama: 3, ani: 1 }, { d: 'La han pegado en la portada. Ahora el manual entero dice que no.' }), uno('Confiar en la costumbre', { fama: -5, din: 1 })] },
  { id: 'rebaja', titulo: 'Piden rebaja por amistad', texto: '{c} recuerda que somos amigos. La amistad, según sus cuentas, son doce de cada cien.', op: [uno('Amigos, pues', { din: -4, fama: 10 }), uno('Seis de cada cien. Conocidos', { din: -1, fama: 3 }), uno('Subir el precio por confianza', { din: 5, fama: -10 }, { d: 'Han pagado. Han dejado de escribir por su santo.' })] },
];
export function vivirRutas(P, l, dt) {
  if (P.unida || P.mes < ABREN) return; const r = R(l), f0 = rinde(P, l), z = talla(l);
  for (const id of Object.keys(r.con)) { const e = ruta(id).e; if (leFalta(P, l, id) > 0) continue; const m = -(e.mat ?? 0) * z * dt, hay = m > 0 ? Math.min(1, l.mat / m) : 1; l.mat = Math.max(0, l.mat - (m > 0 ? m : m * f0)); if (hay < 1 && l.k === 0) gasta(l, 'Comercio exterior', m * (1 - hay) * 0.4); const f = l.k ? f0 * hay : f0; const d = (e.din ?? 0) * z * Math.max(1, l.prd * 0.8) * dt; if (d) (d > 0 ? gana : gasta)(l, 'Comercio exterior', Math.abs(d) * (d > 0 ? f : 1)); if (e.com) l.com += (e.com * f * l.pob * dt) / 1000; if (e.car) l.car += (e.car * f * l.pob * dt) / 1e6; if (e.pat) l.pat = lim(l.pat + e.pat * dt, 0, 100); if (e.prd) l.prd += e.prd * dt; r.fama = lim(r.fama + 0.12 * (1 - r.fama / 100) * dt, 0, 100); if (!r.fijo?.[id] && P.mes - r.con[id] >= DURA) { (r.fijo ??= {})[id] = 1; r.fama = lim(r.fama + 6, 0, 100); if (l.k === P.lado && !P.bots) aviso(P, 'bien', `${ruta(id).n} renueva el contrato sin leerlo. Es la mayor muestra de cariño que hay.`); } }
  if (l.k !== P.lado || P.bots) { if (Math.floor(P.mes) % 9 === 4 && r.bot !== Math.floor(P.mes)) { r.bot = Math.floor(P.mes); const S = rutasDe(P, l).filter((q) => !noRuta(P, l, q.id) && !r.con[q.id] && !leFalta(P, l, q.id)).sort((a, b) => (b.e.din ?? 0) - (a.e.din ?? 0)); if (S[0]) firmaRuta(P, l, S[0].id); } }
  const K = Object.keys(r.con); if (!K.length || P.mes < r.sig || (l.k === P.lado && (P.decision || P.cola.length))) return;
  const S = ENCARGOS.filter((s) => !(r.vio[s.id] > P.mes - 150)); r.sig = P.mes + 15 + P.az() * 12; if (!S.length) return; const s = S[Math.floor(P.az() * S.length)], q = ruta(K[Math.floor(P.az() * K.length)]); r.vio[s.id] = P.mes; const d = { ...s, id: `ru-${s.id}`, tipo: 'inventado', de: 'Comercio exterior', texto: s.texto.replace('{c}', q.n) }; if (l.k === P.lado) ponDecision(P, d, l.k); else decidir(P, d, l.k);
}
