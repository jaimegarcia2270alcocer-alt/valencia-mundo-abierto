// Los astilleros: encargos, gradas, obreros, hierro, calidad, botaduras, pruebas de mar y huelgas. Solo reglas; se guarda en P.ria.ast.
// Tiene su propio azar, sembrado con la partida: quien no tiene astillero juega exactamente la misma partida que antes.
import { ACERO, caro, digno, efecto, mercado } from './economia.js';
import { NAVIERAS, TIPOS, anyoDe } from './barcos.js';
import { astillero, linea } from './ria-estado.js';
import { aviso, desbloquea, hecho, letra, topeFlota } from './partida.js';

const lim = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v)), red = (v) => { const p = v < 3000 ? 10 : v < 30000 ? 100 : 1000; return Math.round(v / p) * p; };
/** Las tres gradas, sobre el plano: x0 la proa (tierra adentro), x1 donde entra en el agua, y el eje. max: eslora que cabe. */
export const GRADAS = { ribera: { nombre: 'Grada de madera', nivel: 1, x0: 14, x1: 54, y: 509, max: 36, B: 11 }, hierro: { nombre: 'Grada de hierro', nivel: 2, x0: 82, x1: 146, y: 452, max: 56, B: 13 }, grande: { nombre: 'Grada grande', nivel: 3, x0: 22, x1: 104, y: 481, max: 70, B: 18 } };
/** Grúas de mástil: [x, lado de la grada]. Siempre con la base en tierra, nunca en el agua. */
export const MASTILES = { hierro: [[96, 1], [122, -1]], grande: [[30, -1], [62, -1], [90, -1], [46, 1]] };
/** Los números son del juego. w: jornadas de trabajo; c: hombres que caben; mad y hie: toneladas; arma: días en el muelle; dif: dificultad. */
export const OBRA = {
  gabarra: { w: 260, c: 10, mad: 9, hie: 1, p: 1300, arma: 6, dif: 2 }, goleta: { w: 1500, c: 24, mad: 52, hie: 3, p: 6900, arma: 22, dif: 12 }, bergantin: { w: 2300, c: 28, mad: 80, hie: 5, p: 10400, arma: 28, dif: 18 },
  remolcador: { w: 2300, c: 50, mad: 4, hie: 66, p: 11800, arma: 24, dif: 16 }, ganguil: { w: 2900, c: 56, mad: 5, hie: 92, p: 14600, arma: 20, dif: 12 }, pesquero: { w: 2700, c: 50, mad: 8, hie: 76, p: 13800, arma: 24, dif: 16 }, vapor: { w: 6200, c: 95, mad: 14, hie: 300, p: 28500, arma: 40, dif: 24 }, pasaje: { w: 9600, c: 120, mad: 40, hie: 350, p: 48500, arma: 60, dif: 34 }, crucero: { w: 88000, c: 330, mad: 120, hie: 2900, p: 372000, arma: 150, dif: 48 }, carguero20: { w: 14500, c: 160, mad: 30, hie: 640, p: 71000, arma: 60, dif: 34 },
};
export const NIVELES = [null, { nombre: 'Carpintería de ribera', p: 3800, d: 45, hombres: 32, cabe: 120, mes: 30, x: 'Una grada de madera, una fosa de aserrar y olor a brea. Salen gabarras y pailebotes.' }, { nombre: 'Astillero de hierro', p: 32000, d: 150, hombres: 150, cabe: 1100, mes: 320, x: 'Grada de hierro, taller de calderas y muelle de piedra. Salen remolcadores y vapores.' }, { nombre: 'Gran astillero', hombres: 420, cabe: 6000, mes: 900, x: 'Grada grande, grúas de vapor y nave de máquinas. Salen correos y cruceros.' }];
export const MEJORAS = {
  martillo: { nombre: 'Grúa de martillo', nivel: 3, desde: 1908, p: 92000, d: 150, x: 'Mete una caldera entera de una vez. El barco pasa un tercio menos de tiempo en el muelle.' }, carola: { nombre: 'Grúa Carola', nivel: 3, desde: 1957, tras: 'dique', p: 160000, d: 160, x: 'La roja. Se trabaja un 10 % más deprisa y se ve desde toda la ría.' },
  sierra: { nombre: 'Sierra de vapor', nivel: 1, p: 2600, d: 30, x: 'La madera se corta en un quinto menos de tiempo.' }, galibos: { nombre: 'Sala de gálibos', nivel: 1, p: 4200, d: 40, x: 'El casco se dibuja en el suelo antes de cortarlo. Sube la calidad.' },
  grua: { nombre: 'Grúa de vapor', nivel: 2, p: 14000, d: 60, x: 'Las planchas suben solas. Se trabaja un 15 % más deprisa.' }, calderas: { nombre: 'Taller de máquinas y calderas', nivel: 2, p: 26000, d: 90, x: 'Las máquinas dejan de venir de fuera. Gasta menos hierro y sube la calidad.' }, dique: { nombre: 'Dique seco', nivel: 2, p: 68000, d: 170, x: 'Los barcos que pasan por la ría entran a limpiar fondos, y pagan.' },
};
export const RITMOS = [['Con calma', .78, 12, -1], ['Normal', 1, 0, -.35], ['A toda prisa', 1.32, -26, 1.7]];
export const FASES = ['Quilla', 'Cuadernas', 'Forro', 'Pintura', 'Listo para botar'];
export const fase = (av) => (av >= 1 ? 4 : av < .12 ? 0 : av < .38 ? 1 : av < .82 ? 2 : 3);
export const nivel = (P) => (linea(P, 'astillero') ? 3 : P.ria?.ast?.nivel ?? 0);
/** Lo que ya se conoce: una grúa de 1957 no sale en el catálogo de 1890. */
export const conocida = (P, k) => !MEJORAS[k].desde || anyoDe(P) > MEJORAS[k].desde - 3;
export const tiene = (P, k) => !!P.ria?.ast?.mejoras.includes(k);
const suerte = (P, A) => { A.az = (Math.imul(A.az ?? (P.semilla * 6151 + 77) | 0, 1664525) + 1013904223) >>> 0; let t = A.az ^ (A.az >>> 15); t = Math.imul(t, 0x2c1b3c6d); t ^= t >>> 12; return (t >>> 0) / 4294967296; };
const saca = (P, A, l) => l[Math.floor(suerte(P, A) * l.length)];
const cobra = (P, v) => { P.din -= v; P.gastado = (P.gastado ?? 0) + v; };
export const sitio = [110, 455];

// ---- precios ----
/** Peseta por tonelada. El hierro propio sale más barato; los dos suben y bajan con los meses. */
export function precios(P) { const m = Math.floor(P.dia / 30), o = 1 + Math.sin(m * .52 + P.semilla) * .1 + Math.sin(m * 1.31) * .05, mio = Object.values(P.hornos).some((h) => h.n); return { madera: Math.round(27 * caro(P) * (2 - o)), hierro: Math.round(41 * caro(P) * mercado(P).acero * o * (mio ? .8 : 1)) }; }
export const jornal = (P) => P.tasas.jornal * 1.1;
export const hombres = (P) => { const n = nivel(P); return n ? NIVELES[n].hombres + (linea(P, 'astillero') > 1 ? 200 : 0) : 0; };
export const almacen = (P) => NIVELES[nivel(P)]?.cabe ?? 0;
const pide = (P, t) => { const o = OBRA[t]; return { mad: o.mad, hie: o.hie * (tiene(P, 'calderas') ? .88 : 1) }; };
/** Lo que se calcula que costará un barco, y los días que lleva con la gente que cabe. */
export function calcula(P, t) { const o = OBRA[t], q = pide(P, t), $ = precios(P), h = Math.min(o.c, hombres(P)), dias = Math.ceil(o.w / (h * (25 / 30) * maquina(P, t))) + Math.round(o.arma * (tiene(P, 'martillo') ? .67 : 1)); return { ...q, dias, coste: red(o.w / maquina(P, t) * jornal(P) + q.mad * $.madera + q.hie * $.hierro) }; }
const maquina = (P, t) => (TIPOS[t].madera ? (tiene(P, 'sierra') ? 1.2 : 1) : (tiene(P, 'grua') ? 1.15 : 1) * (tiene(P, 'carola') ? 1.1 : 1));
export const gradasDe = (P) => Object.entries(GRADAS).filter(([, g]) => nivel(P) >= g.nivel).map(([k, g]) => ({ id: k, ...g, barco: (P.ria?.ast?.gradas ?? []).find((q) => q.grada === k) ?? null }));
/** La grada libre que le va a un barco, o nada. */
export function hueco(P, t) { const T = TIPOS[t]; return gradasDe(P).find((g) => !g.barco && g.max >= T.L && (g.id === 'ribera') === !!T.madera)?.id ?? null; }

// ---- lo que hace quien juega ----
export function impideNivel(P) {
  const A = astillero(P), n = nivel(P) + 1, q = NIVELES[n]; if (!q) return 'Más grande ya no cabe.'; if (A.obra > 0) return `En obras: quedan ${A.obra} días.`; if (n === 1 && P.barcosIdos < 1) return 'Primero, que salga un barco con mineral. Hace falta que alguien vea lo que tarda.';
  if (n === 2 && anyoDe(P) < 1883) return 'En 1883, cuando lleguen las prensas de Inglaterra.'; if (n === 2 && !Object.values(P.hornos).some((h) => h.n)) return 'Hace falta un alto horno encendido.'; if (n === 2 && A.hechos < 2) return `Antes, dos barcos de madera entregados. Van ${A.hechos}.`;
  if (n === 3) return anyoDe(P) < 1888.4 ? 'Hasta 1888 nadie pide barcos tan grandes.' : !P.abre.includes('astillero') ? `Antes, tres barcos de hierro entregados. Van ${A.hierros ?? 0}.` : P.lineas.astillero?.q > 0 ? `En obras: quedan ${P.lineas.astillero.q} días.` : ''; return red(q.p * caro(P)) > P.din ? 'No llega el dinero.' : '';
}
export const precioNivel = (P) => red((NIVELES[nivel(P) + 1]?.p ?? 0) * caro(P));
export function ampliar(P) { const no = impideNivel(P); if (no) return no; if (nivel(P) >= 2) return 'grande'; const A = astillero(P), n = A.nivel + 1; cobra(P, precioNivel(P)); A.obra = A.obraDe = NIVELES[n].d; P.cambios.push('ria'); return ''; }
export const precioMejora = (P, k) => red(MEJORAS[k].p * caro(P));
export function impideMejora(P, k) { const A = astillero(P), m = MEJORAS[k]; if (tiene(P, k)) return 'Ya está.'; if (A.obras[k] > 0) return `En obras: quedan ${A.obras[k]} días.`; if (nivel(P) < m.nivel) return `Hace falta ser ${NIVELES[m.nivel].nombre.toLowerCase()}.`; if (m.desde && anyoDe(P) < m.desde) return `Todavía no la fabrica nadie. Habrá que esperar a ${m.desde}.`; if (m.tras && !tiene(P, m.tras)) return `Antes hace falta: ${MEJORAS[m.tras].nombre.toLowerCase()}.`; return precioMejora(P, k) > P.din ? 'No llega el dinero.' : ''; }
export function mejorar(P, k) { const no = impideMejora(P, k); if (no) return no; cobra(P, precioMejora(P, k)); astillero(P).obras[k] = MEJORAS[k].d; P.cambios.push('ria'); return ''; }
export function contratar(P, n) { const A = astillero(P), v = lim(A.obreros + n, 0, hombres(P)); if (v === A.obreros) return n > 0 ? 'No caben más hombres.' : 'Ya no queda nadie.'; A.obreros = v; return ''; }
export function comprar(P, k, t) { const A = astillero(P), v = Math.min(t, almacen(P) - A[k]), c = Math.round(v * precios(P)[k]); if (v < 1) return 'El almacén está lleno.'; if (c > P.din) return 'No llega el dinero.'; cobra(P, c); A[k] += v; return ''; }
export const alternar = (P) => { const A = astillero(P); A.solo = A.solo === 0 ? 1 : 0; };
export function ritmo(P, id, r) { const q = astillero(P).gradas.find((g) => g.id === id); if (q) q.ritmo = lim(r, 0, 2); return ''; }
export function impideOferta(P, o) { if (!hueco(P, o.tipo)) return gradasDe(P).some((g) => g.max >= TIPOS[o.tipo].L && (g.id === 'ribera') === !!TIPOS[o.tipo].madera) ? 'La grada está ocupada.' : 'No hay grada donde quepa.'; return ''; }
const empieza = (P, o) => { const A = astillero(P); A.gradas.push({ id: A.sig++, tipo: o.tipo, casa: o.casa, nombre: o.nombre, cliente: o.cliente, grada: hueco(P, o.tipo), precio: o.precio, plazo: o.propio ? 0 : P.dia + o.dias, desde: P.dia, av: 0, cal: 0, ritmo: 1, coste: 0, cobrado: 0, real: o.real ?? 0, propio: o.propio ?? 0 }); P.cambios.push('ria'); return A.gradas.at(-1); };
export function aceptar(P, id) { const A = astillero(P), o = A.ofertas.find((q) => q.id === id); if (!o) return 'Esa oferta ya no está.'; const no = impideOferta(P, o); if (no) return no; const q = empieza(P, o), s = Math.round(o.precio * .3); P.din += s; q.cobrado = s; A.ofertas = A.ofertas.filter((w) => w !== o); if (!A.obreros) A.obreros = Math.min(hombres(P), OBRA[o.tipo].c); aviso(P, `Contrato firmado: ${q.nombre}. Adelantan ${letra(s)} pesetas.`, 'bien'); return ''; }
export function rechazar(P, id) { const A = astillero(P); A.ofertas = A.ofertas.filter((q) => q.id !== id); return ''; }
/** Un vapor para la flota de la villa. No lo paga nadie más. */
export function impidePropio(P) { return anyoDe(P) < 1883 || nivel(P) < 2 ? 'Hace falta grada de hierro.' : P.flota.n + astillero(P).gradas.concat(astillero(P).muelle).filter((q) => q.propio).length >= topeFlota(P) ? 'Falta una casa naviera que lo lleve.' : !hueco(P, 'vapor') ? 'La grada está ocupada.' : ''; }
export function propio(P) { const no = impidePropio(P); if (no) return no; const A = astillero(P); empieza(P, { tipo: 'vapor', casa: 'villa', nombre: saca(P, A, ['Artagan', 'Pagoeta', 'Arnotegi', 'Kobetas', 'Serantes', 'Ibaizabal']), cliente: 'La villa', precio: 0, propio: 1 }); if (!A.obreros) A.obreros = Math.min(hombres(P), 95); return ''; }
export function impideBotar(P, id) { const A = astillero(P), q = A.gradas.find((g) => g.id === id); return !q || q.av < 1 ? 'Todavía no flota: le falta barco.' : A.muelle.length ? `El muelle está ocupado por ${A.muelle[0].nombre}.` : A.huelga > 0 ? 'Hay huelga. Nadie quita los calzos.' : ''; }
const FALLOS = [['botella', 'La botella no se rompe a la primera ni a la quinta. A la sexta se rompe la peana.'], ['calzo', 'El casco se para a media grada a pensárselo. Lo empujan con gatos y con adjetivos.'], ['banda', 'Sale con tanta alegría que la ola llega a la banda de música. El pasodoble acaba en burbujas.'], ['sombrero', 'Todo perfecto, salvo doce sombreros, que también se han botado.']];
export function botar(P, id) {
  const no = impideBotar(P, id); if (no) return no; const A = astillero(P), q = A.gradas.find((g) => g.id === id), T = TIPOS[q.tipo], r = suerte(P, A), mal = r < .1 + Math.max(0, 62 - q.cal) / 130 ? saca(P, A, FALLOS) : null, s = Math.round(q.precio * .3); A.gradas = A.gradas.filter((g) => g !== q);
  q.arma = q.de = Math.round(OBRA[q.tipo].arma * (tiene(P, 'martillo') ? .67 : 1)) + (mal?.[0] === 'calzo' ? 6 : 0); q.cobrado += s; P.din += s; A.muelle.push(q); A.bota = { n: (A.bota?.n ?? 0) + 1, id: q.id, tipo: q.tipo, casa: q.casa, grada: q.grada, como: mal?.[0] ?? 'bien', dia: P.dia }; A.prestigio = lim(A.prestigio + (mal ? -.5 : 1.5)); P.animo = lim(P.animo + (T.L > 50 ? 3 : T.L > 25 ? 1.5 : .5)); P.cambios.push('ria');
  hecho(P, mal ? `Botadura de ${q.nombre}: flota, que era lo pedido` : `${q.nombre} resbala hasta la ría entre aplausos`, T.L > 40 ? 5 : T.L > 25 ? 3 : 1, sitio, q.real ? 'basado' : 'inventado', mal ? mal[1] : `${T.nombre} para ${q.cliente}.`); aviso(P, mal ? mal[1] : `${q.nombre} ya flota.${s ? ` Pagan ${letra(s)} pesetas.` : ''}`, mal ? '' : 'bien'); return '';
}
export const precioPaz = (P) => red(astillero(P).obreros * 16 * caro(P));
export function pactar(P) { const A = astillero(P), c = precioPaz(P); if (!(A.huelga > 0)) return 'No hay huelga.'; if (c > P.din) return 'No llega el dinero.'; cobra(P, c); A.huelga = 0; A.cansa = 15; P.tension = lim(P.tension - 3); aviso(P, 'Se firma la paz en el astillero. Vuelven los martillos, y con ellos el dolor de cabeza.', 'bien'); return ''; }

// ---- cada día ----
/** Lo que entra y sale cada mes por tener astillero: jornales, faroles y dique. */
export function cuentaAstillero(P) { const A = P.ria?.ast, n = nivel(P); if (!A || !n) return 0; return Math.round(-A.obreros * jornal(P) * 25 - NIVELES[n].mes * caro(P) + renta(P)); }
/** Lo que deja el dique: cuantos más barcos pasan, más fondos sucios. */
export const renta = (P) => (tiene(P, 'dique') ? Math.round(Math.min(6, 1 + Object.values(P.muelles).filter((q) => q.n).length + P.flota.n * .3) * 430 * mercado(P).flete * caro(P)) : 0);
export const obrerosAstillero = (P) => P.ria?.ast?.obreros ?? 0;
export function diaAstillero(P, s) {
  const A = P.ria?.ast, n = nivel(P); if (!A && !n) return; const a = A ?? astillero(P); if (a.obra > 0 && --a.obra <= 0) { a.nivel++; P.cambios.push('ria'); aviso(P, `${NIVELES[a.nivel].nombre}: abierto.`, 'bien'); hecho(P, a.nivel === 1 ? 'Abre una carpintería de ribera: ya huele a brea' : 'El astillero estrena grada de hierro y pierde el silencio', 3, sitio); }
  if (!nivel(P)) return; for (const k of Object.keys(a.obras)) if (--a.obras[k] <= 0) { delete a.obras[k]; a.mejoras.push(k); P.cambios.push('ria'); aviso(P, `Astillero: ${MEJORAS[k].nombre.toLowerCase()}. Hecho.`, 'bien'); }
  if (a.huelga > 0) { if (--a.huelga <= 0) { a.cansa = 30; aviso(P, 'Los del astillero vuelven al trabajo. Sin prisa, eso sí.'); } } else trabaja(P, a, s);
  for (const q of [...a.muelle]) if (!(a.huelga > 0) && --q.arma <= 0) pruebas(P, a, q);
  for (const q of [...a.gradas]) if (q.av >= 1 && P.dia - q.listo > 45 && !impideBotar(P, q.id)) { botar(P, q.id); aviso(P, `${q.nombre} se bota sin avisar. Estaba cansado de esperar.`); } // si nadie mira, el barco sale igual
  if (P.dia % 30 === 0) mesAst(P, a);
}
function trabaja(P, a, s) {
  const vivas = a.gradas.filter((q) => q.av < 1), tope = vivas.reduce((t, q) => t + OBRA[q.tipo].c, 0), manos = a.obreros * Math.max(.3, s.plantilla) * (efecto(P, 'huelga') > 0 ? .4 : 1), $ = precios(P); a.falta = ''; let cansa = -.4;
  for (const q of vivas) {
    const o = OBRA[q.tipo], [, v, mas, c] = RITMOS[q.ritmo], g = Math.min(o.c, manos * (o.c / tope)); q.manos = Math.round(g); if (g < .5) continue; let d = Math.min(1 - q.av, (g * (25 / 30) * v * maquina(P, q.tipo)) / o.w); const m = pide(P, q.tipo);
    for (const [k, t] of [['madera', m.mad], ['hierro', m.hie]]) { const hace = d * t; if (a[k] >= hace || !hace) continue; if (a.solo === 0) { a.falta ||= k; d = Math.min(d, a[k] / t); continue; } const x = Math.min(almacen(P) - a[k], Math.max(hace, t * .08)), c2 = x * $[k] * 1.12; if (c2 > P.din) { a.falta ||= k; d = Math.min(d, a[k] / t); continue; } cobra(P, c2); a[k] += x; } // el capataz compra al día, y al día es más caro
    a.madera = Math.max(0, a.madera - d * m.mad); a.hierro = Math.max(0, a.hierro - d * m.hie); q.coste += d * (m.mad * $.madera + m.hie * $.hierro) + g * jornal(P) * (25 / 30);
    const cal = lim(62 + a.prestigio * .14 + mas + (tiene(P, 'galibos') ? 8 : 0) + (tiene(P, 'calderas') && !TIPOS[q.tipo].madera ? 7 : 0) - o.dif * .35 - (a.cansa > 55 ? 9 : 0)); const antes = fase(q.av); if (d > 0) q.cal = (q.cal * q.av + cal * d) / (q.av + d); q.av += d; if (q.av > .99999) { q.av = 1; q.listo = P.dia; aviso(P, `${q.nombre} está listo para botar. Falta la botella.`, 'bien'); } if (fase(q.av) !== antes) P.cambios.push('ria'); cansa = Math.max(cansa, c);
  }
  if (a.falta && !(a.diceFalta > P.dia)) { a.diceFalta = P.dia + 60; aviso(P, `El astillero está parado: falta ${a.falta}.`, 'mal'); } a.cansa = lim(a.cansa + cansa * .5 + (P.tasas.jornal < digno(P) - .2 ? .25 : 0)); // la prisa se paga con sueño
}
function pruebas(P, a, q) {
  const v = q.cal + (suerte(P, a) - .5) * 26; if (v < 42 && !q.vuelve) { q.vuelve = 1; q.arma = q.de = 18; const c = red(OBRA[q.tipo].p * .05 * caro(P)); cobra(P, c); q.coste += c; q.cal = lim(q.cal + 14); aviso(P, `Pruebas de mar de ${q.nombre}: se escora hacia donde hay taberna. Vuelve al muelle, ${letra(c)} pesetas.`, 'mal'); return; }
  const tarde = q.plazo ? Math.max(0, P.dia - q.plazo) : 0, multa = Math.min(.25, tarde * .0035), como = v > 78 ? 'bien' : v > 42 ? 'normal' : 'mal', final = Math.round(q.precio * (1 - multa + (como === 'bien' ? .05 : como === 'mal' ? -.22 : v < 60 ? -.09 : 0))) - q.cobrado; P.din += final; q.cobrado += final; a.muelle = a.muelle.filter((w) => w !== q); a.hechos++; if (!TIPOS[q.tipo].madera) a.hierros = (a.hierros ?? 0) + 1;
  a.prestigio = lim(a.prestigio + (como === 'bien' ? 4 : como === 'normal' ? 2 : -5) * (TIPOS[q.tipo].L > 40 ? 1.4 : .8) * (como === 'mal' ? 1 : 1 - a.prestigio / 115) - Math.min(6, tarde / 25)); a.gana += q.cobrado - q.coste; a.historia.push({ nombre: q.nombre, tipo: q.tipo, dia: P.dia, cal: Math.round(q.cal), gana: Math.round(q.cobrado - q.coste), tarde }); if (a.historia.length > 40) a.historia.shift(); if (q.propio) P.flota.n++; P.cambios.push('ria');
  const T = TIPOS[q.tipo]; if (T.L > 25) hecho(P, `${q.nombre} pasa las pruebas de mar${como === 'mal' ? ' cogido de la mano' : ''}`, T.L > 50 ? 4 : 2, sitio, q.real ? 'basado' : 'inventado', `${T.nombre} para ${q.cliente}, hecho en la ría.`); aviso(P, `${q.nombre}, entregado${tarde ? ` con ${tarde} días de retraso` : ' a tiempo'}. ${q.propio ? 'Ya es de la villa.' : `Pagan ${letra(final)} pesetas.`}`, como === 'mal' ? 'mal' : 'bien');
  if (!P.abre.includes('astillero') && a.hierros >= 3 && anyoDe(P) >= 1888.4) abreGrande(P);
}
const abreGrande = (P) => { desbloquea(P, 'astillero'); aviso(P, 'Ya se puede levantar el gran astillero. Unos señores de Madrid preguntan si aquí se hacen cruceros.', 'bien'); };
/** Un nombre que no lleve ya otro barco reciente. Todos inventados. */
const MAS = { costa: ['Tres Hermanas', 'Nueva Esperanza', 'Santa Clara', 'Marichu', 'El Porvenir', 'Amable Rosita', 'Tío Pancho', 'Virgen del Mar', 'Sin Prisa', 'La Formal'], arriaran: ['Gorbea', 'Amboto', 'Urkiola', 'Lemona', 'Upo', 'Zaldi'], olaveaga: ['Bizkargi', 'Sabigain', 'Mugarra', 'Saibi', 'Eretza'], junta: ['Paciencia Pública', 'Trámite', 'Buena Letra', 'Marea Baja', 'Calado', 'Boya Tercera', 'Conforme'] };
function bautizo(P, a, casa) { const dados = new Set([...a.gradas, ...a.muelle, ...a.ofertas, ...a.historia.slice(-16)].map((q) => q.nombre)), l = [...NAVIERAS[casa].barcos, ...(MAS[casa] ?? [])], libre = l.filter((n) => !dados.has(n)), n = saca(P, a, libre.length ? libre : l); return libre.length ? n : `${n} II`; }
const MARINA = ['Vizcaya', 'Almirante Oquendo'];
function mesAst(P, a) {
  if (!P.abre.includes('astillero') && (a.hierros ?? 0) >= 3 && anyoDe(P) >= 1888.4) abreGrande(P); a.ofertas = a.ofertas.filter((o) => o.hasta > P.dia); const n = nivel(P), y = anyoDe(P);
  if (a.cansa > 55 && a.obreros > 15 && suerte(P, a) < .3) { a.huelga = 45; aviso(P, 'Huelga en el astillero: demasiada prisa y poco domingo.', 'mal'); hecho(P, 'Paran los martillos del astillero y se oye la ría', 4, sitio, 'inventado', 'Se ha trabajado meses a toda prisa.'); }
  const ya = (a.marina ??= []).length; if (n > 2 && y > 1889 && y < 1896 && ya < 2 && !a.ofertas.some((o) => o.tipo === 'crucero') && a.prestigio > 24) { const k = MARINA[ya]; a.marina.push(k); a.ofertas.push({ id: a.sig++, tipo: 'crucero', casa: 'marina', cliente: 'Ministerio de Marina', nombre: k, precio: red(OBRA.crucero.p * caro(P) * (.94 + suerte(P, a) * .08)), dias: 780, hasta: P.dia + 240, real: 1 }); aviso(P, `El Ministerio de Marina pide un crucero: ${k}. Pagan a plazos y con sellos.`, 'otro'); }
  if (a.ofertas.length < 3 && suerte(P, a) < .27 + a.prestigio / 300) {
    const l = [['gabarra', 3], ['goleta', 3], ...(y < 1890 ? [['bergantin', 1.5]] : []), ...(n > 1 ? [['remolcador', 2], ['ganguil', P.lineas.hierro ? 2 : .5], ['vapor', 3 * mercado(P).flete], ...(y > 1892 ? [['pesquero', 1.6]] : [])] : []), ...(n > 2 ? [['pasaje', 1.6], ['carguero20', 2.4]] : [])].filter(([k]) => y >= TIPOS[k].desde && y <= TIPOS[k].hasta); if (!l.length) { if (!a.sinpedidos) { a.sinpedidos = 1; aviso(P, 'Ya nadie pide barcos de este tamaño. Los de ahora no caben en la ría.', 'mal'); } return; } const t = l.reduce((q, w) => q + w[1], 0); let r = suerte(P, a) * t, k = l[0][0]; for (const [q, w] of l) if ((r -= w) <= 0) { k = q; break; }
    const T = TIPOS[k], casa = T.madera ? 'costa' : k === 'remolcador' || k === 'ganguil' ? 'junta' : k === 'pesquero' ? 'costa' : saca(P, a, ['arriaran', 'olaveaga']), c = calcula(P, k); a.ofertas.push({ id: a.sig++, tipo: k, casa, cliente: NAVIERAS[casa].nombre, nombre: bautizo(P, a, casa), precio: red(OBRA[k].p * caro(P) * (T.madera ? 1 : .55 + .45 * mercado(P).flete) * (.9 + suerte(P, a) * .16 + a.prestigio / 900)), dias: Math.round(c.dias * (1.35 + suerte(P, a) * .7) + 25), hasta: P.dia + 120 });
  }
  if (!a.primera) { a.primera = 1; a.ofertas.push({ id: a.sig++, tipo: 'gabarra', casa: 'costa', cliente: NAVIERAS.costa.nombre, nombre: 'Segundo Aviso', precio: red(1600 * caro(P)), dias: 130, hasta: P.dia + 200 }); }
  a.prestigio = lim(a.prestigio - (a.prestigio > 35 ? a.prestigio * .006 : 0));
}
void ACERO;
