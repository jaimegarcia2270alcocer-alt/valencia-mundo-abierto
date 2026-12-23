// El río y tú: cuándo viene la próxima riada, qué se puede hacer con la tierra y qué deja el agua al irse.
import { caudal, correr, crecida, DURA, GUARDA, L, OBRAS_TIERRA, PRECIO_BAJAR, PRECIO_PUERTA, PRECIO_SUBIR, recuento, relieve, TIERRA } from './agua.js';
import { FONDO, FONDO_HUERTA, FRENTE } from './red.js';

const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
export const PRECIO_ESTUDIO = 90, SACOS = (P) => Math.round((150 + P.pob * 0.05) / 10) * 10;
/** n: cuántas han venido. mes: cuándo toca la próxima. prot: lo protegida que se sabe que está la ciudad, en %. */
export const nuevoRio = () => ({ n: 0, mes: null, prot: null, viejo: false, ultimo: null, viene: null, monton: 0 });

/** Octubre es el mes malo: la gota fría. Entre una y otra pasan de seis a ocho años de ciudad. */
export function fijarRiada(P, espera = 72 + Math.floor(P.azar() * 3) * 12) { const m = P.luna() + espera; P.rio.mes = m + ((9 - (m % 12) + 12) % 12); }

export const falta = (P) => (P.rio.mes === null ? null : P.rio.mes - P.luna());

/** Quien pone una fábrica mira antes el río: con la ciudad protegida vienen más empresas; si se sabe que se inunda, menos. */
export const seguridad = (P) => (P.rio.prot === null ? 0 : limitar((P.rio.prot - 62) * 0.42, -16, 16));

/** ¿Toca riada este mes? La de octubre de 2024 no es un juego: alrededor de esa fecha no viene ninguna inventada. */
export function tocaRiada(P) {
  if (P.rio.mes === null || P.luna() < P.rio.mes) return false;
  if (P.mes() > 2022 * 12 + 9 && P.mes() < 2026 * 12) { P.rio.mes += 12; return false; }
  return true;
}

/** Empieza a subir el agua. */
export function soltar(P, op) { P.rio.viene = op; P.crecida = crecida(P, caudal(P.rio.n), op); }

/** El agua se ha ido: se cuentan los daños y se busca fecha para la siguiente. */
export function acabar(P) {
  const c = P.crecida; if (!c) return null; while (!correr(c, DURA));
  const r = { ...recuento(P, c), anyo: P.anyo(), aviso: !!c.aviso }; P.crecida = null;
  const salva = P.mod('aviso', 0) ? 0.67 : 1; // con sensores en los barrancos da tiempo a subir las cosas
  for (const p of P.red.parcelas.values()) {
    if (!p.n) continue; const d = c.max[c.R.casilla(p.x, p.y)] ?? 0; if (d < 0.35) continue;
    const k = p.z === 4 ? 1 - Math.min(0.5, d * 0.3) : 1 - Math.min(0.45, 0.1 + d * 0.16 * salva); p.dano = Math.round(Math.min(24, 4 + d * 8) * salva); p.fuego = 0; p.g = p.g.map((n) => n * k); p.o *= k; P.cambiadas.add(p.id);
  }
  if (!P.rio.viene?.aviso && r.gente > 50) P.grupos.vecinos = limitar(P.grupos.vecinos - 14, 0, 100);
  if (r.campos) P.mods.push({ nombre: 'Campos con barro', meses: 4, m: { cosecha: 1 - Math.min(0.4, r.campos * 0.006) } });
  P.dinero -= r.limpiar = Math.round((r.casas + r.negocios) * 1.6 + r.campos * 0.4);
  Object.assign(P.rio, { n: P.rio.n + 1, prot: r.libre, viejo: false, ultimo: r, viene: null }); fijarRiada(P);
  return r;
}

/** Ensaya la próxima riada sin que caiga una gota. Devuelve dónde llegaría el agua. */
export function ensayo(P) { return crecida(P, caudal(P.rio.n)); }
export function apuntarEnsayo(P, c) { const r = recuento(P, c); P.rio.prot = r.libre; P.rio.viejo = false; return r; }
export const pegaEnsayo = (P) => (P.dinero < PRECIO_ESTUDIO ? 'No hay dinero' : '');

// ---- mover tierra ----
const toca = (R, p, k) => { // si una parcela pisa una casilla
  const H = p.f ? FONDO_HUERTA : FONDO, c = Math.cos(p.r), s = Math.sin(p.r); for (let i = 0; i <= 3; i++) for (let j = 0; j <= 6; j++) { const u = (i / 3 - 0.5) * (FRENTE - 8), v = (j / 6 - 0.5) * (H - 8); if (R.casilla(p.x + u * c - v * s, p.y + u * s + v * c) === k) return true; } return false;
};

/** Casillas que hay bajo una pasada del ratón o del dedo, sin huecos en las esquinas: por una esquina no pasa un canal. */
export function pasada(P, puntos) {
  const R = relieve(P), l = []; const mete = (k) => { if (k >= 0 && !l.includes(k)) l.push(k); };
  for (let n = 0; n < puntos.length; n++) {
    const b = puntos[n], a = puntos[n - 1] ?? b, m = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 12));
    for (let i = 1; i <= m; i++) { const k = R.casilla(a.x + ((b.x - a.x) * i) / m, a.y + ((b.y - a.y) * i) / m), u = l.at(-1); if (u !== undefined && k >= 0 && k !== u && k % R.w !== u % R.w && Math.floor(k / R.w) !== Math.floor(u / R.w)) mete(Math.floor(u / R.w) * R.w + (k % R.w)); mete(k); }
  }
  return l;
}

/** Lo que cuesta dejar unas casillas a una altura, y cuáles no se pueden tocar. */
export function estudiarTierra(P, casillas, obra) {
  const R = relieve(P), { red } = P, alto = OBRAS_TIERRA[obra][0], r = { bien: [], mal: [], coste: 0, puertas: 0, campos: [], motivo: '', sube: 0, baja: 0, fuera: 0, alto }, a = L / 4, cerca = casillas.length ? [...red.parcelas.values()].filter((p) => casillas.some((k) => { const [x, y] = R.centro(k); return Math.abs(p.x - x) < 75 && Math.abs(p.y - y) < 75; })) : [];
  const no = (k, m) => { r.mal.push(k); r.motivo ||= m; };
  for (const k of casillas) {
    const [x, y] = R.centro(k), t = R.tipo[k], ya = P.tierra[k] ?? 0; if (ya === alto) { r.bien.push(k); continue; }
    if (t === 1) { no(k, 'Ahí hay mar'); continue; }     if (t && alto > 0) { no(k, 'No se puede tapar el río: haz el dique en la orilla'); continue; }
    let calle = 0, muro = 0; const i0 = (k % R.w) * a, j0 = Math.floor(k / R.w) * a; for (let j = 0; j < a; j++) for (let i = 0; i < a; i++) { const v = red.suelo[(j0 + j) * red.ancho + i0 + i]; if (v === 2) calle++; else if (v === 4 || v === 6 || v === 7) muro++; }
    if (muro) { no(k, 'Hay una vía, una muralla o un monumento'); continue; }
    if (calle > 4 && alto < 0) { no(k, 'No se puede cavar debajo de una calle'); continue; }
    const pisa = cerca.filter((p) => toca(R, p, k)); if (pisa.some((p) => p.z && p.z !== 4)) { no(k, 'Hay edificios o suelo pintado'); continue; }
    for (const p of pisa) if (p.z === 4 && red.esMio(p.x, p.y) && !r.campos.includes(p)) r.campos.push(p);
    r.bien.push(k); const d = alto - ya; if (d > 0) r.sube += d; else r.baja -= d; if (!red.esMio(x, y)) r.fuera += Math.abs(d); if (calle > 4 && alto > 0) r.puertas++;
  }
  const propia = Math.min(r.sube, P.rio.monton + r.baja); r.propia = propia;
  r.coste = Math.round((r.sube - propia) * PRECIO_SUBIR + propia * 6 + r.baja * PRECIO_BAJAR + r.fuera * 8 + r.puertas * PRECIO_PUERTA + r.campos.length * (P.justo ? 7 : 2.5));
  if (r.coste > P.dinero) r.motivo ||= 'No hay dinero'; r.ok = r.bien.length > 0 && r.coste <= P.dinero && r.sube + r.baja > 0; return r;
}

/** Marca en el suelo de la ciudad las casillas con tierra movida, para que no se construya encima. */
export function marcarTierra(P) {
  const R = relieve(P), { red } = P, a = L / 4; for (let q = 0; q < red.base.length; q++) if (red.base[q] === TIERRA) red.base[q] = 0;
  for (const k of Object.keys(P.tierra)) { const i0 = (k % R.w) * a, j0 = Math.floor(k / R.w) * a; for (let j = 0; j < a; j++) for (let i = 0; i < a; i++) { const q = (j0 + j) * red.ancho + i0 + i; if (!red.base[q]) red.base[q] = TIERRA; } }
}

export function moverTierra(P, casillas, obra) {
  const e = estudiarTierra(P, casillas, obra); if (!e.ok) return e;
  const R = relieve(P), xs = [], ys = []; P.dinero -= e.coste; P.rio.monton = Math.max(0, P.rio.monton + e.baja - e.propia); P.expropiar(e.campos.length);
  for (const k of e.bien) { if (e.alto) P.tierra[k] = e.alto; else delete P.tierra[k]; const [x, y] = R.centro(k); xs.push(x); ys.push(y); }
  marcarTierra(P); for (const p of [...P.red.parcelas.values()]) if ((!p.z || p.z === 4) && e.bien.some((k) => toca(R, p, k))) P.red.parcelas.delete(p.id);
  P.red.repasar([], true, [Math.min(...xs) - 60, Math.min(...ys) - 60, Math.max(...xs) + 60, Math.max(...ys) + 60]); P.rio.viejo = P.rio.prot !== null; P.calcularBarrios();
  return e;
}

export const guardan = (P) => [...P.red.parcelas.values()].reduce((s, p) => s + (p.sv && p.n ? GUARDA[p.sv] ?? 0 : 0), 0);
