// El dinero de la villa: precios de fuera, PIB por sectores, capital que entra o se va, tensión obrera y comparación con España.
// La historia mueve los precios y la partida decide qué se hace con ellos. Las series de juego son aproximadas; las reales llevan fuente en docs/BILBAO.md.
import { EDIFICIOS as E, OBRAS as O } from './catalogo.js';
import { cifra } from './vecinos.js';
import { ayudaMar, lleva, libres } from './mundo.js';
import { bonoConcejo } from './concejo.js';
import { bonoNormas } from './ordenanzas.js';
import { bonoOrden } from './orden.js';
import { bonoTecnica } from './tecnica.js';
import { bonoTransporte } from './transporte.js';
import { bonoLeyes } from './acuerdos.js';
import { bonoGrupos } from './grupos.js';
import { bonoEstatus } from './estatus.js';

/** Un vecino, una peseta o una tonelada del juego cuentan por tantos de verdad. */
export const ESCALA = 25;
const curva = (L) => (a) => { if (a <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (a <= L[i][0]) { const [x, y] = L[i - 1], [X, Y] = L[i]; return y + ((Y - y) * (a - x)) / (X - x); } return L.at(-1)[1]; };
// ---- precios y costumbres del juego, no son datos: siguen la forma de cada época ----
export const MINERAL = curva([[1876, 9], [1879, 10], [1881, 12], [1886, 8.6], [1890, 11], [1894, 8.8], [1899, 13], [1901, 14], [1904, 11], [1907, 14], [1911, 12], [1914, 13], [1915, 11.5], [1917, 18], [1919, 21], [1920, 23], [1921.3, 12], [1923, 14.5], [1926, 14], [1929, 16], [1932, 11], [1934, 11.5], [1936, 13.5], [1938, 15], [1941, 12], [1947, 15], [1957, 17], [1965, 13], [1975, 12], [1985, 9], [2030, 8]]);
export const ACERO = curva([[1876, 1], [1882, 1.05], [1887, 0.9], [1892, 1], [1900, 1.2], [1904, 1.02], [1908, 1.08], [1914, 1.16], [1915, 1.35], [1917, 2.1], [1918.5, 2.6], [1920, 2.2], [1921.4, 1.4], [1923, 1.55], [1926, 1.6], [1929.8, 1.85], [1931.5, 1.45], [1933, 1.38], [1936, 1.6], [1938, 1.7], [1943, 1.9], [1951, 1.75], [1960, 1.6], [1973, 1.75], [1977, 1.25], [1985, 1], [1996, 0.9], [2006, 1.25], [2010, 0.95], [2022, 1.3], [2030, 1.1]]);
export const FLETE = curva([[1876, 1], [1885, 0.8], [1889, 1.3], [1894, 0.8], [1900, 1.7], [1904, 0.8], [1908, 0.75], [1912, 1.3], [1914, 1.15], [1915.5, 2.3], [1917, 4.4], [1918.7, 5], [1919.8, 3], [1920.8, 1.5], [1921.5, 0.85], [1923, 0.9], [1927, 1], [1929, 1.05], [1931, 0.72], [1933, 0.7], [1936, 0.95], [1938, 1.2], [1940, 2.6], [1944, 2.8], [1946, 1.5], [1951, 1.7], [1956, 1.8], [1962, 1], [1973, 1.6], [1976, 0.8], [1986, 0.65], [1995, 0.9], [2007, 1.7], [2010, 0.9], [2021, 1.5], [2030, 1.05]]);
const VETA = curva([[1876, 1], [1899, 1], [1906, 0.86], [1914, 0.7], [1923, 0.55], [1929, 0.48], [1936, 0.38], [1950, 0.34], [1965, 0.26], [1980, 0.14], [1993, 0.04], [2030, 0.04]]), VIDA = curva([[1876, 1], [1890, 1.06], [1899, 1.2], [1906, 1.32], [1914, 1.42], [1916, 1.62], [1918, 2.1], [1920, 2.55], [1923, 2.3], [1927, 2.35], [1930, 2.3], [1933, 2.2], [1936, 2.25], [1938, 2.4], [1941, 2.75], [1947, 2.7], [1953, 2.4], [1960, 2.25], [1974, 2.2], [1982, 2.35], [2000, 2.2], [2012, 2.35], [2022, 2.45], [2030, 2.4]]), CARO = curva([[1876, 1], [1890, 1.18], [1900, 1.45], [1914, 1.8], [1918, 2.7], [1920, 3.2], [1923, 2.9], [1930, 2.9], [1936, 2.8], [1942, 3], [1952, 3], [1960, 3.5], [1974, 5], [1985, 5.4], [1997, 6], [2007, 7.6], [2013, 6.6], [2030, 7.6]]);
/** Cuánto más produce cada mano desde 1936. Las cuentas siguen en pesetas de 1936: así un precio de 1990 se puede comparar con uno de 1950. Curva del juego, con la forma de la economía española. */
export const AUGE = curva([[1936, 1], [1941, 0.86], [1950, 1], [1960, 1.45], [1974, 2.9], [1984, 3], [1992, 3.9], [2008, 5.2], [2013, 4.7], [2025, 5.6], [2045, 7]]);
/** El peso de las fábricas: llega arriba en 1974 y baja con la reconversión. */
const FABRIL = curva([[1936, 1], [1974, 1.05], [1985, 0.62], [1996, 0.4], [2010, 0.42], [2045, 0.45]]);
export const auge = (P) => AUGE(anyo(P));
// ---- series reales para comparar ----
/** PIB de España, en millones de pesetas de cada año: Prados de la Escosura (1993) para 1880, 1890, 1900 y 1910. Entre medias se interpola; antes es aproximado. Desde 1914 es estimación nuestra: se alarga con el salto que da otra serie entre 1913 y 1929 (Comín y Díaz: de 19.321 a 52.404); de 1930 a 1936, casi plano. Desde 1937, en pesetas de 1936, estimación nuestra con el ritmo de la serie de Maddison. */
export const ESPANA = curva([[1876, 8900], [1880, 9011], [1890, 8838], [1900, 10258], [1910, 11687], [1914, 12300], [1916, 14800], [1918, 20500], [1920, 26500], [1922, 24500], [1924, 26500], [1929, 33300], [1931, 32500], [1933, 31000], [1936, 32500], [1937, 29500], [1940, 27400], [1945, 29000], [1950, 31400], [1960, 48200], [1967, 88000], [1973, 136600], [1980, 166000], [1990, 242800], [2000, 321000], [2008, 408000], [2013, 375000], [2019, 425000], [2025, 465000], [2040, 560000]]);
export const CITADOS = [1880, 1890, 1900, 1910];
/** Habitantes de España en millones: censos de 1877, 1887, 1897, 1900 y 1910. */
export const HABITANTES = curva([[1877, 16.63], [1887, 17.56], [1897, 18.13], [1900, 18.62], [1910, 19.93], [1920, 21.3], [1924, 22.1], [1930, 23.56], [1936, 24.8], [1940, 26], [1950, 28.1], [1960, 30.6], [1970, 34], [1981, 37.7], [1991, 38.9], [2001, 40.8], [2011, 46.8], [2021, 47.4], [2030, 49]]);
/** PIB por habitante en dólares de 1990 (Maddison): la misma serie, redondeada; en medio, una línea recta y desde 2008, estimación. */
export const POR_CABEZA = { espana: curva([[1870, 1207], [1913, 2056], [1929, 2739], [1935, 2583], [1940, 2080], [1950, 2189], [1960, 3072], [1973, 7661], [1990, 12055], [2000, 15600], [2008, 19700], [2030, 22500]]), ingles: curva([[1870, 3190], [1913, 4921], [1929, 5503], [1938, 6266], [1950, 6939], [1960, 8645], [1973, 12025], [1990, 16430], [2000, 20350], [2008, 23740], [2030, 27500]]), frances: curva([[1870, 1876], [1913, 3485], [1929, 4710], [1938, 4466], [1944, 2422], [1950, 5271], [1960, 7546], [1973, 13114], [1990, 18093], [2000, 20800], [2008, 22200], [2030, 24500]]) };

const ANYO0 = 1876 + 7 / 12, lim = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
export const anyo = (P) => ANYO0 + P.dia / 360;
const salto = (P, n) => (cifra(P.semilla * 13 + n, Math.floor(P.dia / 30)) - 0.5) * 2 * [0, 0.05, 0.15][P.modo ?? 1];
export const efecto = (P, k) => P.efectos.reduce((t, e) => t + (e.k === k && e.hasta > P.dia ? e.v : 0), 0) + bonoConcejo(P, k) + bonoNormas(P, k) + bonoOrden(P, k) + bonoTecnica(P, k) + bonoTransporte(P, k) + bonoLeyes(P, k) + bonoGrupos(P, k) + bonoEstatus(P, k);
export const mercado = (P) => { const a = anyo(P); return { mineral: MINERAL(a) * (1 + salto(P, 1)), acero: ACERO(a) * (1 + salto(P, 2)), flete: FLETE(a) * (1 + salto(P, 3) * 1.6), veta: VETA(a) }; };
export const nivel = (P, k) => P.comarcas?.[k]?.n ?? 0, ley = (P, k) => (P.leyes?.[k] ?? -1) > P.dia;
/** Lo que cuesta vivir y el jornal con el que se vive sin apuros. */
export const vida = (P) => VIDA(anyo(P)) * (ley(P, 'arancel') ? 1.05 : 1) * (1 - nivel(P, 'castilla') * 0.03) * (ley(P, 'ferro') ? 0.97 : 1) * (Object.values(P.casas).some((c) => c.k === 'alhondiga' && c.q <= 0) ? 0.97 : 1) + efecto(P, 'vida') + ayudaMar(P).vida;
/** El comercio cobra a los precios de cada año: hasta 1914 apenas se nota; con la guerra, del todo. */
const precios = (P) => { const v = VIDA(anyo(P)); return v < 1.42 ? 0.75 + 0.25 * v : 1.105 * (v / 1.42) ** 1.25; };
export const digno = (P) => 2.5 * vida(P) * Math.max(1, AUGE(anyo(P))) ** 0.5;
/** Construir se pone caro con los años. */
export const caro = (P) => CARO(anyo(P));
/** Los sucesos cuestan y pagan según lo grande que sea la villa. */
export const escala = (P) => lim(((P.pib?.t ?? 0) / 450000) ** 0.72, 1, 26);
export const redondo = (v) => { const a = Math.abs(v), p = a < 1000 ? 10 : a < 10000 ? 100 : a < 100000 ? 1000 : 5000; return Math.round(v / p) * p; };

// ---- PIB ----
export const SECTORES = { mina: 'La mina', puerto: 'Puerto y navieras', hierro: 'Hierro y talleres', comercio: 'Comercio y banca', obra: 'Construcción' };
const listas = (P, k) => Object.values(P.casas).filter((c) => c.k === k && c.q <= 0).length;
export const flota = (P) => (P.flota?.n ?? 0) + (P.flota?.otros ?? 0);
export function sectores(P, s) {
  const M = mercado(P), pob = s.pob, up = (k) => 1 + efecto(P, k), rasgo = P.fam?.gen > 1 ? P.fam.rasgo : '', ac = P.lineas.aceria?.n ?? 0, as = P.lineas.astillero?.n ?? 0, para = efecto(P, 'huelga') > 0 ? 0.25 : 1;
  const A = AUGE(anyo(P)), fab = A * FABRIL(anyo(P)); const hierro = fab * ((P.fundido ?? 0) * 17 + listas(P, 'taller') * 2300 * s.plantilla * para + ac * 30000 * s.plantilla * para + as * 15000 * (0.6 + 0.4 * M.flete) * s.plantilla * para) * M.acero * (ley(P, 'arancel') ? 1.22 : 1) * (1 + nivel(P, 'asturias') * 0.05) * (rasgo === 'maquinas' ? 1.06 : 1);
  const mar = ayudaMar(P); return { mina: (P.saca ?? 0) * M.mineral * up('mina'), puerto: ((P.salido ?? 0) * 2.4 * M.flete + (libres(P) + (P.flota?.otros ?? 0)) * 1500 * M.flete + (P.brutoMar ?? 0) * 1.25) * (1 + (P.lineas.hierro?.n ? 0.12 : 0) + (ley(P, 'ria') ? 0.12 : 0) + nivel(P, 'santander') * 0.05) * A ** 0.6 * up('puerto'), hierro: hierro * (1 + mar.hierro) * up('hierro'),
    comercio: (pob * 17 + P.gente.rica * 90 + listas(P, 'oficinas') * 9000 + listas(P, 'tecno') * 12000 + (P.lineas.guggen?.n ? 14000 : 0) + (P.lineas.aero?.n ? 7000 : 0)) * (1 + Math.min(5, listas(P, 'banco')) * 0.07 + (P.lineas.tranvia?.n ? 0.06 : 0) + (P.lineas.arenal?.n ? 0.04 : 0) + (P.lineas.puentev?.n ? 0.05 : 0) + (P.lineas.puented?.n ? 0.05 : 0) + (ley(P, 'ferro') ? 0.07 : 0) + nivel(P, 'durango') * 0.035 + s.cub('escuela') * 0.06 + (listas(P, 'estacion') ? 0.05 : 0) + (P.lineas.metro?.n ? 0.09 : 0) + (P.lineas.salve?.n ? 0.03 : 0)) * (1 + mar.comercio) * (0.82 + P.animo * 0.003) * precios(P) * A * (1 + lim((anyo(P) - 1960) * 0.012, 0, 0.4)) * up('comercio'), obra: P.gastado ?? 0 };
}
/** Una vez al mes: el PIB de un año a este ritmo, sin saltos bruscos. */
export function cerrarPib(P, s) {
  const S = sectores(P, s), A = P.pib ?? { t: 0, s: {}, cap: 0 }; let t = 0; for (const k of Object.keys(SECTORES)) { const q = k === 'obra' ? 0.09 : 0.22, v = S[k] * 12; A.s[k] = (A.s[k] ?? 0) + (v - (A.s[k] ?? 0)) * q; t += A.s[k]; } P.gastado = 0; P.salido = 0;
  A.t = t; A.cap = s.pob > 20 ? t / s.pob : 0; P.pib = A; if (P.dia % 180 === 0) P.pibs.push([P.dia, Math.round(t), Math.round(A.cap), Math.round(A.s.mina), Math.round(A.s.puerto), Math.round(A.s.hierro), Math.round(A.s.comercio), Math.round(A.s.obra)]);
}
/** Cuánto pesa Bilbao: parte del PIB de España y PIB por habitante frente a otros. */
export function peso(P) { const a = anyo(P), esp = ESPANA(a), capE = esp / HABITANTES(a), t = P.pib?.t ?? 0, cap = P.pib?.cap ?? 0, rel = cap / capE; return { a, parte: ((t * ESCALA) / (esp * 1e6)) * 100, real: t * ESCALA, espana: esp, cap, capE, rel, ingles: (rel * POR_CABEZA.espana(a)) / POR_CABEZA.ingles(a), frances: (rel * POR_CABEZA.espana(a)) / POR_CABEZA.frances(a), aprox: !CITADOS.includes(Math.round(a)) }; }

// ---- capital ----
export const CASAS = { ing: 'Inglés', bel: 'Belga', fra: 'Francés', loc: 'De aquí' };
/** Por qué el dinero quiere venir o irse. Cada línea sale en la hoja de economía. */
export function razones(P, s) {
  const M = mercado(P), t = P.tasas, bancos = Math.min(5, listas(P, 'banco'));
  return [['Precio del mineral', (M.mineral - 10) * 3], ['Tasa del mineral', -(t.arbitrio - 0.5) * 30], ['Jornales', -(t.jornal - digno(P)) * 13], ['Tensión en el trabajo', -(P.tension - 30) * 0.32], ['Lo que recela Madrid', -Math.max(0, P.sospecha - 40) * 0.35], ['Obras de la ría y vías', (P.lineas.hierro?.n ? 8 : 0) + (P.lineas.tren?.n ? 5 : 0) + (P.lineas.tranvia?.n ? 2 : 0) + (ley(P, 'ria') ? 4 : 0)], ['Bancos y escuelas', bancos * 2.4 + s.cub('escuela') * 4], ['Salud y agua', (s.agua - 0.8) * 10 + (P.salud - 50) * 0.08], ['Amigos de fuera', ayudaMar(P).clima], ['Oro guardado y discreción', P.oro ? Math.min(5, ((P.oro.kg * 3444) / Math.max(1, P.pib?.t ?? 1)) * 40) + P.oro.fama * 0.05 : 0], ['Lo que ha pasado', efecto(P, 'clima')]].map(([n, v]) => [n, Math.round(v * 10) / 10]);
}
export function capital(P, s) {
  const I = P.inv, suma0 = razones(P, s).reduce((t, [, v]) => t + v, -4), meta = lim(50 + 50 * Math.tanh(suma0 / 58)); I.clima += (meta - I.clima) * 0.16; if (s.pob < 40) return;
  const pib = P.pib.t / 12, g = lim((I.clima - 34) / 40, -0.7, 1.35), gan = (P.pib.s.mina + P.pib.s.hierro + P.pib.s.puerto) / 12, M = mercado(P), reparto = { ing: 0.5 + (P.lineas.tren?.n ? 0.2 : 0), bel: 0.18, fra: 0.2 + (s.hornos ? 0.08 : 0) }; let entra = 0;
  I.quedan = lim(0.1 + Math.min(5, listas(P, 'banco')) * 0.05 + (P.m.participa ?? 0) * 0.02 + (P.m.bolsa ? 0.06 : 0) + Math.max(0, anyo(P) - 1885) * 0.006 + efecto(P, 'quedan'), 0.05, 0.6);
  const fuera = pib * 0.085 * g * (0.7 + M.mineral / 33), suma = reparto.ing + reparto.bel + reparto.fra; for (const k of ['ing', 'bel', 'fra']) { const v = (fuera * reparto[k]) / suma, d = Math.max(-I[k], v); I[k] += d; entra += d; } const mio = gan * I.quedan * 0.42 * lim(0.35 + g * 0.65, 0, 1.2); I.loc += mio; entra += mio;
  I.mes = entra; I.bolsa = lim(I.bolsa + entra, 0, 60000 + P.pib.t * 0.35);
}
/** Por qué está caldeado el trabajo. */
export function motivosTension(P, s) { const a = anyo(P), L = bonoLeyes(P, 'tension'), G = bonoGrupos(P, 'tension'); return [['Jornal frente a lo que cuesta vivir', (digno(P) - P.tasas.jornal) * 30], ['Barracones', s.barracones * 34], ['Gente sin trabajo', s.paro * 26], ['Humo', s.humo * 0.1], ['Jornada sin límite', P.m.diez || P.gr?.v.jornada ? 0 : 9], ['Ideas nuevas', lim((a - 1886) * 1.1, 0, 14)], ['Escuelas', -s.cub('escuela') * 6], ['Hospitales', -s.cub('hospital') * 7], ['Ayuda a la Margen Izquierda', -nivel(P, 'margen') * 4], ['Mano del alcalde', P.fam?.gen > 1 && P.fam.rasgo === 'gente' ? -7 : 0], ['Leyes de la villa', L], ['Grupos contentos o enfadados', G], ['Trabajo fijo y seguro médico', -lim((a - 1942) * 0.3, 0, 7)], ['Se acostumbran a vivir mejor', lim((a - 1955) * 0.6, 0, 16)], ['Fábricas que cierran', a > 1975 && a < 1998 ? Math.sin(((a - 1975) / 23) * Math.PI) * 20 * (P.m.oficio84 ? 0.5 : 1) : 0], ['Lo demás: concejo, barrios y sucesos', efecto(P, 'tension') - L - G]]; }
/** Lo caldeado que está el trabajo: de 0 a 100. */
export function tensar(P, s) { const meta = lim(motivosTension(P, s).reduce((t, [, v]) => t + v, 16)); P.tension += (meta - P.tension) * 0.12; void E; void O; void lleva; }
