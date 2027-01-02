import { abierto as conPuerto, aforo, tasas } from './puerto.js';
import { PARKING } from './sitios.js';
import { MAS } from './catalogo.js';
import { conServicios, epocaDe, rinde, ser } from './mejoras.js';
import { nomina } from './ciencia.js';
import { precioLuz, RECARGO } from './electrica.js';
import { parado } from './tropiezos.js';
import { pegaLujo } from './barrios.js';
import { LEYES } from './politica.js';
import { independiente } from './futuro.js';
// Dinero, mercancías y edificios. Los importes van en miles de pesetas; los precios son del juego, no históricos.
import { TIPOS, ZONA } from './red.js';
import { CUIDADO_NIVEL } from './niveles.js';
import { carga, coberturaBus, nodoDe, largoLinea, TRANSPORTE } from './trafico.js';
import { calcularRedes, faltaRed, llega } from './redes.js';
import { cubre, faltaVivienda, mercadoLaboral, MEZCLA, mudanzas } from './trabajo.js';
import { CLASE, comarcas, costeLineas, tierra, traer, vender } from './comercio.js';
import { costeOrden } from './orden.js';
import { CENTROS } from './rotondas.js';
import { TRATO } from './expats.js';
import { costeDistritos, topeAltura } from './distritos.js';
import { APOYO, demandaTaller, elegirRamo, RAMOS } from './industria.js';

const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
export const CABEN = [0, 20, 56, 120];
// clase de vivienda: barata, normal, cara y de lujo
export const CLASES_CASA = [
  { nombre: 'Barata', cabe: 1.35, ritmo: 1.8, renta: 0.7, calidad: -9 },
  { nombre: 'Normal', cabe: 1, ritmo: 1, renta: 1, calidad: 0 },
  { nombre: 'Cara', cabe: 0.65, ritmo: 0.65, renta: 2.4, calidad: 6 },
  { nombre: 'De lujo', cabe: 0.4, ritmo: 0.5, renta: 5.2, calidad: 9 },
];
export const caben = (p, n = p.n) => Math.round(CABEN[n] * CLASES_CASA[p.e ?? 1].cabe);
export const cabenEnObra = (p) => (p.obra ? caben(p, p.obra) - (p.n ? caben(p) : 0) : 0);
export const EMPLEO = { 2: [0, 10, 22, 44], 3: [0, 18, 36, 70], 4: [0, 3, 3, 3], 6: [0, 28, 70, 150] };
export const SEDERA = 110; // puestos de la fábrica de seda con la que empieza todo
export const BIENES = {
  hortaliza: { nombre: 'Hortalizas', base: 4 },
  naranja: { nombre: 'Naranjas', base: 6 },
  chufa: { nombre: 'Chufa', base: 7 },
  arroz: { nombre: 'Arroz', base: 5 },
  seda: { nombre: 'Seda', base: 22 },
  mueble: { nombre: 'Muebles', base: 20 },
  azulejo: { nombre: 'Azulejos', base: 14 },
  maquina: { nombre: 'Maquinaria', base: 32 },
  conserva: { nombre: 'Conservas', base: 12 },
  madera: { nombre: 'Madera', base: 3, fuera: true },
  hilo: { nombre: 'Hilo de seda', base: 3, fuera: true },
  acero: { nombre: 'Acero', base: 5, fuera: true },
}; // «fuera»: aquí no se produce y hay que traerlo
export const CULTIVOS = ['hortaliza', 'naranja', 'chufa', 'arroz'];
export const LINDE_ARROZ = -1100; // al sur de aquí el agua de la Albufera permite el arroz
const CONSUMO = { hortaliza: 0.028, naranja: 0.006, chufa: 0.004, arroz: 0.011, mueble: 0.0045, seda: 0.0015, azulejo: 0.003, maquina: 0.0012, conserva: 0.008 };
export const SERVICIOS = {
  pozo: { nombre: 'Pozo', grupo: 'agua', coste: 260, mes: 4, empleo: 2, agua: 120, texto: 'Da agua a unos 800 vecinos.' },
  deposito: { nombre: 'Depósito elevado', grupo: 'agua', coste: 1300, mes: 16, empleo: 5, agua: 650, texto: 'Agua para más de 4.000 vecinos.' },
  bombeo: { nombre: 'Estación de bombeo', grupo: 'agua', coste: 4600, mes: 52, empleo: 14, agua: 2800, varia: 'rio', texto: 'Agua del río para una ciudad entera. Si hay sequía, da menos.' },
  acequia: { nombre: 'Toma de acequia', grupo: 'agua', coste: 420, mes: 5, empleo: 2, agua: 240, varia: 'rio', huerta: 1, texto: 'Agua barata que se le quita al riego. Los llauradors lo notan, y en sequía da menos.' },
  potabilizadora: { nombre: 'Potabilizadora', grupo: 'agua', coste: 9800, mes: 105, empleo: 34, agua: 7200, varia: 'rio', desde: 1970, rio: 420, texto: 'Limpia el agua del Turia para media provincia. Tiene que estar a menos de 420 m del río.' },
  depuradora: { nombre: 'Agua reutilizada', grupo: 'agua', coste: 5200, mes: 70, empleo: 16, agua: 2300, humo: 1.6, tecnica: 'reutilizar', texto: 'Limpia el agua usada y la devuelve para regar y baldear. No le afecta la sequía, pero huele: lejos de las casas.' },
  desaladora: { nombre: 'Desaladora', grupo: 'agua', coste: 13500, mes: 260, empleo: 30, agua: 8600, gasta: 1500, tecnica: 'membranas', texto: 'Agua de mar sin sal. Le da igual la sequía, pero es cara y se bebe 1.500 kW de luz.' },
  caseta: { nombre: 'Fábrica de luz', grupo: 'luz', coste: 300, mes: 5, empleo: 2, luz: 130, carbon: 0.06, humo: 0.6, texto: 'Una caldera de carbón mueve una dinamo. Alcanza para un pueblo pequeño y mancha la ropa tendida.' },
  subestacion: { nombre: 'Central de motores', grupo: 'luz', coste: 1700, mes: 32, empleo: 8, luz: 800, texto: 'Motores de gasóleo para barrios con talleres. No gasta carbón.' },
  termica: { nombre: 'Central térmica', grupo: 'luz', coste: 6500, mes: 60, empleo: 45, luz: 4200, carbon: 0.025, humo: 4, texto: 'Muchísima luz, muchísimo humo y carbón a vagones. Ponla lejos.' },
  salto: { nombre: 'Salto de agua', grupo: 'luz', coste: 3600, mes: 30, empleo: 12, luz: 1700, varia: 'rio', rio: 320, texto: 'Luz limpia con la fuerza del río. Solo a menos de 320 m del Turia, y en sequía da menos.' },
  incineradora: { nombre: 'Quemar la basura', grupo: 'luz', coste: 5400, mes: 74, empleo: 28, luz: 2300, humo: 3, desde: 1978, basura: 1, texto: 'Hace luz con la basura y abarata la limpieza de las calles. Echa humo, y nadie la quiere al lado.' },
  molino: { nombre: 'Aerogenerador', grupo: 'luz', coste: 3000, mes: 14, empleo: 2, luz: 1500, varia: 'viento', tecnica: 'eolica', texto: 'Sin humo y sin combustible. Los meses flojos de viento da poco más de la mitad.' },
  gas: { nombre: 'Central de gas', grupo: 'luz', coste: 14500, mes: 310, empleo: 36, luz: 11500, humo: 1.2, desde: 2002, texto: 'Mucha luz con poco humo. El gas se compra fuera, y se paga todos los meses.' },
  solar: { nombre: 'Placas solares', grupo: 'luz', coste: 2400, mes: 6, empleo: 2, luz: 1100, varia: 'sol', tecnica: 'solar', texto: 'Casi gratis una vez puestas. En invierno dan bastante menos.' },
  escuela: { tema: 'escuela', nombre: 'Escuela', coste: 900, mes: 40, empleo: 16, radio: 480, da: 11, texto: 'Mejora los barrios a menos de 480 m. Los hijos de jornaleros aprenden un oficio.' },
  ambulatorio: { tema: 'salud', nombre: 'Ambulatorio', coste: 1300, mes: 56, empleo: 20, radio: 620, da: 9, texto: 'Mejora los barrios a menos de 620 m.' },
  parque: { nombre: 'Jardín de barrio', coste: 250, mes: 8, empleo: 2, radio: 230, da: 7, texto: 'Sube el valor del suelo a su alrededor.' },
  mercado: { nombre: 'Mercado de barrio', coste: 1000, mes: 22, empleo: 26, radio: 420, da: 6, texto: 'Da salida a la huerta y abarata la compra.' },
  biblioteca: { nombre: 'Biblioteca', coste: 1400, mes: 34, empleo: 12, radio: 560, da: 7, desde: 1966, texto: 'Libros, silencio y calefacción gratis a menos de 560 m.' },
  deporte: { nombre: 'Polideportivo', coste: 1900, mes: 44, empleo: 14, radio: 640, da: 8, desde: 1970, texto: 'Pistas y piscina para los barrios a menos de 640 m.' },
  hospital: { tema: 'salud', nombre: 'Hospital', coste: 9500, mes: 330, empleo: 180, radio: 1700, da: 11, desde: 1969, texto: 'Atiende a media ciudad: 1.700 m a la redonda. Da mucho trabajo a titulados.' },
  bomberos: { nombre: 'Parque de bomberos', coste: 1500, mes: 48, empleo: 18, radio: 1300, da: 2, auxilio: 1, texto: 'A menos de 1.300 m, el barro y los incendios se limpian en la mitad de tiempo.' },
  tanque: { nombre: 'Tanque de tormentas', coste: 2600, mes: 14, empleo: 3, texto: 'Se traga 150.000 m³ de la calle cuando llega el agua. Protege su barrio, no la ciudad.' },
  inundable: { nombre: 'Parque inundable', coste: 900, mes: 14, empleo: 3, radio: 420, da: 6, texto: 'Un jardín hundido: casi siempre es parque y, en la riada, guarda 60.000 m³.' },
  ...MAS,
  politecnica: { tema: 'ciencia', nombre: 'Escuela Politécnica', coste: 7000, mes: 180, empleo: 150, radio: 900, da: 8, ciencia: 40, unica: true, pide: 'politecnico', texto: 'El centro de todo lo que viene: 40 plazas de investigación, ingenieros y técnicas nuevas en el panel Ciencia.' },
};
conServicios(SERVICIOS);

/** Los que van con sirena: si su calle o la ciudad están atascadas, llegan menos lejos. */
export const URGE = new Set(['bomberos', 'ambulatorio', 'hospital', 'materno', 'socorro', 'comisaria'].filter((k) => SERVICIOS[k]));
export function alcance(P, p) {
  const R = ser(p).radio; if (!URGE.has(p.sv)) return R; const t = P.red.tramos.get(p.t);
  return R * (1 - Math.min(0.45, Math.max(0, P.trafico.atasco - 0.08) * 0.9 + (t ? limitar(carga(t) - 0.85, 0, 0.5) * 0.4 : 0)));
}

export function calcularBarrios(P) {
  calcularRedes(P);
  const { red } = P, servicios = [], humos = [], bus = coberturaBus(P);
  P.sedes = {}; const T = (P.sumas = { ciencia: 0, crimen: {}, malestar: {} }), publicos = [], epoca = epocaDe(P.anyo());
  for (const p of red.parcelas.values()) { p.at = p.n && p.z !== 1 && p.z !== 4 ? Math.max(0, epoca - epocaDe(p.an || 1964)) : 0; if (!p.sv || !p.n) continue; publicos.push(p); P.sedes[p.sv] = (P.sedes[p.sv] ?? 0) + 1; }
  publicos.sort((a, b) => (b.mj ?? 0) - (a.mj ?? 0) || a.id - b.id); const van = {}; P.efectos = []; // si solo cuentan unos pocos, cuentan los mejores
  for (const p of publicos) { const S = ser(p), k = p.sv, i = (van[k] = (van[k] ?? 0) + 1); if (i <= (SERVICIOS[k].tope ?? 1)) P.efectos.push(...S.ms); T.ciencia += S.ciencia ?? 0; if (S.crimen && i <= 4) (T.crimen[S.crimen > 0 ? 'baja' : 'sube'] = (T.crimen[S.crimen > 0 ? 'baja' : 'sube'] ?? 0) + S.crimen); if (S.malestar && i <= 3) T.malestar[k] = (T.malestar[k] ?? 0) + S.malestar; }
  const nube = P.mod('humo', 1);
  let vivos = 0, sq = 0;
  const zonas = new Map(), sitio = (p) => Math.round(p.x / 150) * 8192 + Math.round(p.y / 150); // cómo es la vivienda de alrededor
  for (const p of red.parcelas.values()) {
    if (!p.n) continue;
    if (p.z === ZONA.VIVIENDA) { const z = sitio(p), k = zonas.get(z) ?? [0, 0, 0]; k[0] += Math.min(1.5, (p.e ?? 1) - 1); k[1]++; k[2] += p.e === 0; zonas.set(z, k); }
    if (p.z === ZONA.SERVICIO) { const S = ser(p); if (S.da) servicios.push(p); if (S.humo) humos.push([p, S.humo, 420]); }
    if (p.z === ZONA.TALLER) humos.push([p, (p.n === 3 ? 1.6 : 0.8) * (p.at ? 1 : epoca ? 0.75 : 1) * RAMOS[p.c ?? 0].humo * nube * (p.dn?.humos ? 0.35 : 1), 170]);
  }
  const murallas = red.lienzos.flatMap((l) => (red.muralla[l.i] === 2 ? [] : l.trozos.flatMap((t) => { const n = Math.ceil(t.largo / 120); return Array.from({ length: n }, (_, i) => { const s = ((i + 0.5) / n - 0.5) * t.largo; return { x: t.x + Math.cos(t.r) * s, y: t.y + Math.sin(t.r) * s, R: red.muralla[l.i] ? 210 : 100, da: red.muralla[l.i] ? 7 : -3 }; }); }))).sort((a, b) => b.da - a.da);
  const glorietas = (red.rotondas ?? []).filter((n) => CENTROS[n.k]?.da && n.tramos.length > 2).map((n) => ({ x: n.x, y: n.y, da: CENTROS[n.k].da })).sort((a, b) => b.da - a.da);
  // cada servicio y cada humo se apunta en los cuadros a los que alcanza: así cada parcela solo mira los suyos
  const cerca = (l, sitio, radio) => { const m = new Map(); for (const e of l) { const [x, y] = sitio(e), R = radio(e); for (let i = Math.floor((x - R) / 200); i <= (x + R) / 200; i++) for (let j = Math.floor((y - R) / 200); j <= (y + R) / 200; j++) { const k = i * 4096 + j, q = m.get(k); if (q) q.push(e); else m.set(k, [e]); } } return m; };
  const deServicio = cerca(servicios.map((s) => ({ x: s.x, y: s.y, sv: s.sv, da: ser(s).da, R: alcance(P, s) })), (s) => [s.x, s.y], (s) => s.R), deHumo = cerca(humos, (h) => [h[0].x, h[0].y], (h) => h[2]);
  const M = { ruido: P.mod('ruido', 1), valor: P.mod('valor', 0), calidad: P.mod('calidad', 0) }, conMercado = P.hechos.includes('mercado');
  const { hitos, casco } = P.red.mapa, comida = P.precios.hortaliza / BIENES.hortaliza.base - 1;
  const agobio = 5.5 * Math.log(Math.max(1, P.pob / 6000)); // una ciudad grande agobia, pero cada vecino más pesa menos
  for (const p of red.parcelas.values()) {
    if (p.z === ZONA.HUERTA || p.f) { p.v = 0.15; continue; }
    const t = red.tramos.get(p.t), centro = Math.min(Math.hypot(p.x - casco[0], p.y - casco[1]), conMercado ? Math.hypot(p.x - hitos.mercado[0], p.y - hitos.mercado[1]) - 300 : Infinity);
    const enMuro = murallas.length && p.x > -1700 && p.x < 400 && p.y > -200 && p.y < 1950;
    const cuadro = Math.floor(p.x / 200) * 4096 + Math.floor(p.y / 200);
    let da = 0, verde = 0;
    const visto = {};
    for (const s of deServicio.get(cuadro) ?? []) {
      if (!visto[s.sv] && Math.hypot(p.x - s.x, p.y - s.y) < s.R) { visto[s.sv] = 1; da += s.da; if (s.sv === 'parque') verde = 1; }
    }
    if (enMuro) for (const w of murallas) { const d = (p.x - w.x) ** 2 + (p.y - w.y) ** 2; if (d < w.R * w.R) { da += w.da; break; } } // una muralla cuidada da gusto; en ruinas, no
    for (const w of glorietas) if ((p.x - w.x) ** 2 + (p.y - w.y) ** 2 < 14400) { da += w.da; break; } // una rotonda bien puesta alegra la esquina
    if (da > 38) da = 38 + (da - 38) * 0.3; // a partir de ahí, otro edificio bueno se nota menos
    p.esc = visto.escuela || visto.oficios || visto.adultos; p.pol = visto.politecnica; p.ins = visto.instituto || visto.universitario;
    let humo = 0;
    for (const [w, h, r] of deHumo.get(cuadro) ?? []) if (Math.abs(p.x - w.x) < r && Math.abs(p.y - w.y) < r) humo = Math.min(9, humo + h);
    const n = p.dn, ruido = limitar(carga(t) * 13, 0, 18) * M.ruido * (t.peatonal ? 0.2 : [1, 0.6, 0.35][t.calma ?? 0]) + humo * 2.2 + (n?.ocio === 1 ? 5 : n?.ocio === 2 ? -2 : 0), linea = (bus.get(nodoDe(red, p))?.q ?? 0) * 11;
    const gusto = (t.peatonal ? 4 : 0) + (n ? [0, 1, 3][n.calma] + n.alquiler * 4 + [0, 3, -4][n.impuesto] : 0);
    p.da = da; p.ruido = ruido; p.verde = verde; const vz = zonas.get(sitio(p)); p.fama = vz ? vz[0] / vz[1] : 0; p.pobres = vz ? vz[2] / vz[1] : 0;
    const paso = p.z === ZONA.COMERCIO ? Math.min(0.14, (t.pie ?? 0) / 4500) + (t.peatonal ? 0.05 : 0) : t.peatonal ? 0.03 : 0; // a las tiendas les conviene la gente que pasa por delante
    p.v = limitar(paso + 0.62 - centro / 4200 + da / 95 + verde * 0.07 + linea / 90 - ruido / 80 + (vz ? (vz[0] / vz[1]) * 0.13 : 0) + M.valor + (n ? [0, 0.04, -0.05][n.impuesto] + [0, 0.02, 0.03][n.calma] : 0), 0.05, 1);
    const seco = (1 - llega(P, p, 'agua')) * 26 + (1 - llega(P, p, 'luz')) * 18;
    const q = 53 - agobio + gusto + da + linea - ruido - (P.impuestos.vivienda - 9) * 2.2 - Math.max(0, P.paro - 6) * 0.75 - limitar(comida, -0.4, 0.8) * 14 - Math.max(0, P.alquiler - 1.2) * 8 - seco
      - Math.max(0, P.trafico.media - 200) * 0.03 + M.calidad - (p.dano ? 18 : 0) + (p.z === ZONA.VIVIENDA ? CLASES_CASA[p.e ?? 1].calidad : 0);
    p.q += (limitar(q, 0, 100) - p.q) * 0.35;
    if (p.z === ZONA.VIVIENDA && p.n) { sq += p.q * p.o; vivos += p.o; }
  }
  const ch = P.chabolas[0] + P.chabolas[1];
  P.calidad = vivos + ch ? (sq + ch * 12) / (vivos + ch) : 50;
}

/** Cuentas de la población, de los puestos de trabajo y de lo que pide la ciudad. */
export function contar(P) {
  const c = { caja: 0, pob: 0, cabe: 0, enCasa: 0, comercio: 0, taller: 0, huerta: 0, servicio: 0, obra: 0, otros: 0, oficina: 0, casas: 0, renta: 0, campos: 0, gente: [...P.chabolas, 0], ramos: [0, 0, 0, 0, 0], tomas: 0, puestosNivel: [0, 0, 0] };
  const pon = (n, mezcla) => mezcla.forEach((m, l) => { c.puestosNivel[l] += n * m; });
  for (const p of P.red.parcelas.values()) {
    if (p.obra) c.obra += 5;
    if (!p.n) continue;
    if (p.z === ZONA.VIVIENDA) { c.enCasa += p.o; c.cabe += caben(p); c.casas++; c.renta += p.o * CLASES_CASA[p.e ?? 1].renta * (0.75 + p.v * 0.5) * (p.dn ? [1, 0.7, 1.3][p.dn.impuesto] * (p.dn.alquiler ? 0.92 : 1) : 1); for (let l = 0; l < 3; l++) c.gente[l] += p.g[l]; }
    else if (p.z === ZONA.SERVICIO) { const S = ser(p); c.servicio += S.empleo; if (S.huerta) c.tomas++; pon(S.empleo, MEZCLA.servicio); }
    else if (p.z === ZONA.HUERTA) { if (P.red.esMio(p.x, p.y)) { c.huerta += 3; c.campos++; pon(3, MEZCLA.huerta); } }
    else if (p.z === ZONA.COMERCIO) { c.comercio += EMPLEO[2][p.n]; c.caja += EMPLEO[2][p.n] * rinde(p) * (p.dn ? [1, 1.25, 0.9][p.dn.ocio] * [1, 0.85, 1.15][p.dn.impuesto] : 1); pon(EMPLEO[2][p.n], MEZCLA.comercio); }
    else if (p.z === ZONA.OFICINA) { c.oficina += EMPLEO[6][p.n]; c.despacho = (c.despacho ?? 0) + EMPLEO[6][p.n] * rinde(p); pon(EMPLEO[6][p.n], MEZCLA.despacho); }
    else { const n = EMPLEO[3][p.n]; c.taller += n; c.ramos[p.c ?? 0] += n; pon(n, RAMOS[p.c ?? 0].mezcla); }
  }
  c.pob = c.enCasa + P.chabolas[0] + P.chabolas[1];
  c.taller += SEDERA; pon(SEDERA, RAMOS[1].mezcla);
  c.otros = Math.round((8 + c.pob * 0.045) * P.mod('empleo', 1)); pon(c.otros, MEZCLA.oficina); pon(c.obra, MEZCLA.obra); // ayuntamiento, transporte y obras
  P.cuenta = c;
  P.pob = Math.round(c.pob);
  mercadoLaboral(P);
  P.sedera = SEDERA * cubre(P, RAMOS[1].mezcla);
  const vacias = limitar(1 - (P.cubierto[0] + P.cubierto[1]) / 2, 0, 1); // si no hay manos, nadie abre más
  P.demanda = {
    vivienda: limitar((faltaVivienda(P) / Math.max(45, c.pob * 0.1)) * 100 + P.mod('demandaV', 0), -100, 100),
    comercio: limitar(((c.pob * 0.13 * P.mod('ventas', 1)) / Math.max(12, c.comercio) - 1) * 150 + P.seguridad() * 0.6 + P.mod('demandaC', 0) - (P.impuestos.comercio - 9) * 4 - vacias * 40, -100, 100),
    taller: limitar(demandaTaller(P) + P.seguridad() + (P.paro - 5) * 3 - vacias * 130, -100, 100),
    oficina: limitar((quierenDespacho(P) / Math.max(30, c.oficina) - 1) * 150 + P.mod('demandaO', 0) - (P.impuestos.comercio - 9) * 4 - limitar(1 - P.cubierto[2], 0, 1) * 60, -100, 100),
    huerta: limitar(((P.precios.hortaliza / 4 + P.precios.naranja / 6 + P.precios.chufa / 7) / 3 - 0.78) * 190 - (P.impuestos.huerta - 6) * 4 + P.mod('demandaH', 0) - vacias * 90, -100, 100),
  };
}

/** Puestos de oficina que la ciudad podría llenar: crece con los años, los titulados, los vuelos y la Politécnica, y baja cuando la gente trabaja desde casa. */
export function quierenDespacho(P) { const a = limitar((P.anyo() - 1970) / 40, 0, 1.25); return P.pob * (0.012 + a * 0.095) * limitar(0.55 + (P.cuenta.gente[2] / Math.max(1, P.pob)) * 3.2, 0.55, 1.5) * (1 - 0.8 * (P.enCasa ?? 0)) * (1 + Math.min(0.4, (P.vuelos?.negocio ?? 0) / 1600)) * (P.sedes.politecnica ? 1.1 : 1); }

/** Con qué altura se construye la primera vez, según la densidad de la zona y el valor del suelo. */
const primera = (p) => (p.z === ZONA.HUERTA ? 1 : Math.min(topeAltura(p), p.d >= 3 && (p.v > 0.32 || p.e === 0) ? 3 : p.d >= 2 && (p.v > 0.2 || p.e === 0) ? 2 : 1));
const ritmo = (p) => (p.sv && SERVICIOS[p.sv].lento ? 0.11 / SERVICIOS[p.sv].lento : p.z === ZONA.HUERTA ? 0.2 : (0.11 / (0.7 + 0.3 * p.obra)) * (p.z === ZONA.VIVIENDA ? CLASES_CASA[p.e ?? 1].ritmo : 1));

export function crecer(P) {
  const { red, demanda: D } = P, orden = [...red.parcelas.values()], auxilio = orden.filter((p) => p.sv && p.n && SERVICIOS[p.sv].auxilio), plazo = P.mod('obras', 1), permiso = P.mod('alturas', 0) ? 1 : 0, tam = Math.min(1, 0.3 + P.pob / 2500) * (1 - 0.62 * limitar((P.pob - 800) / 4500, 0, 1)); // una aldea crece como siempre; una ciudad, con más calma
  const cupo = { 1: (Math.max(0, D.vivienda) / 12) * tam, 2: (Math.max(0, D.comercio) / 16) * tam, 3: (Math.max(0, D.taller) / 18) * tam, 4: (Math.max(0, D.huerta) / 9) * tam, 6: (Math.max(0, D.oficina) / 26) * tam };
  for (const k in cupo) cupo[k] = Math.floor(cupo[k]) + (P.azar() < cupo[k] % 1 ? 1 : 0);
  const inicio = Math.floor(P.azar() * orden.length), cubreRamo = RAMOS.map((r) => cubre(P, r.mezcla)), cubreTienda = cubre(P, MEZCLA.comercio), cubreDespacho = cubre(P, MEZCLA.despacho);
  for (let k = 0; k < orden.length; k++) {
    const p = orden[(inicio + k) % orden.length];
    if (p.obra) {
      p.p += ritmo(p) * plazo;
      if (p.p >= 1) { p.p = 0; p.n = p.obra; p.obra = 0; p.an = P.anyo(); P.cambiadas.add(p.id); } else if (Math.floor(p.p * 3) !== Math.floor((p.p - ritmo(p) * plazo) * 3)) P.cambiadas.add(p.id);
      continue;
    }
    if (!p.z) continue;
    if (p.dano) { p.dano = Math.max(0, p.dano - (auxilio.some((b) => Math.hypot(b.x - p.x, b.y - p.y) < alcance(P, b)) ? 2 : 1)); if (!p.dano) P.cambiadas.add(p.id); continue; }
    if (p.z !== ZONA.SERVICIO && cupo[p.z] > 0 && !(p.z === ZONA.TALLER && p.dn?.humos === 2) && !(p.z === ZONA.VIVIENDA && p.dn?.alquiler && P.azar() < 0.35) && !faltaRed(P, p)) {
      if (!p.n) {
        if (p.z === ZONA.VIVIENDA && p.e === 3 && pegaLujo(p).length) continue; // el dinero no va a cualquier sitio
        if (P.azar() < (p.z === ZONA.HUERTA ? 0.3 : 0.12 + p.v * 0.35)) {
          p.obra = primera(p); p.p = 0; cupo[p.z] -= p.obra === 1 ? 1 : p.obra * 1.3;
          if (p.z === ZONA.HUERTA) p.c = elegirCultivo(P, p);
          if (p.z === ZONA.TALLER) p.c = elegirRamo(P);
          P.cambiadas.add(p.id);
        }
      } else if (p.z !== ZONA.HUERTA && p.n < Math.min(topeAltura(p), (p.d ?? 1) + permiso) && p.o >= (p.z === ZONA.VIVIENDA ? caben(p) : EMPLEO[p.z][p.n]) * 0.86 && P.azar() < 0.05 * p.v) {
        if (p.n === 1 ? p.v > 0.3 : p.v > 0.42) { p.obra = p.n + 1; p.p = 0; cupo[p.z] -= 1.5; P.cambiadas.add(p.id); }
      }
    }
    if (!p.n || p.z === ZONA.VIVIENDA) continue;
    if (p.z === ZONA.SERVICIO) p.o = ser(p).empleo * cubre(P, MEZCLA.servicio);
    else if (p.z === ZONA.HUERTA) p.o += (3 * P.cubierto[0] - p.o) * 0.1;
    else {
      const taller = p.z === ZONA.TALLER, despacho = p.z === ZONA.OFICINA, marcha = limitar(1 + D[taller ? 'taller' : despacho ? 'oficina' : 'comercio'] / 160, 0.35, 1) * (0.4 + 0.6 * llega(P, p, 'luz'));
      p.o += (EMPLEO[p.z][p.n] * (taller ? cubreRamo[p.c ?? 0] : despacho ? cubreDespacho : cubreTienda) * marcha - p.o) * 0.1;
    }
  }
  mudanzas(P);
}

export function elegirCultivo(P, p) {
  const w = CULTIVOS.map((c) => c === 'arroz' && p.y > LINDE_ARROZ ? 0 : Math.max(0.05, P.precios[c] / BIENES[c].base - 0.45) * (c === 'chufa' ? 0.35 : c === 'arroz' ? 2.4 : c === 'naranja' ? 0.9 : 1) * tierra(c, p.x, p.y) ** 2.5);
  let k = P.azar() * w.reduce((a, b) => a + b, 0);
  return w.findIndex((v) => (k -= v) <= 0);
}

/** Producción, consumo y precios de un mes. Lo que sobra sale fuera; lo que falta se trae. */
export function mercado(P) {
  const hace = Object.fromEntries(Object.keys(BIENES).map((b) => [b, 0])), c = P.cuenta, pide = Object.fromEntries(Object.keys(BIENES).map((b) => [b, c.pob * (CONSUMO[b] ?? 0)])), obreros = [0, P.sedera, 0, 0, 0];
  pide.chufa *= P.mod('horchata', 1);
  for (const p of P.red.parcelas.values()) {
    if (!p.n || p.dano) continue;
    if (p.z === ZONA.HUERTA) {
      if (P.azar() < 0.012) { const n = elegirCultivo(P, p); if (n !== p.c) { p.c = n; P.cambiadas.add(p.id); } }
      if (P.red.esMio(p.x, p.y)) hace[CULTIVOS[p.c ?? 0]] += (p.f ? 2.6 : 1.8) * tierra(CULTIVOS[p.c ?? 0], p.x, p.y) * P.mod('cosecha', 1) * limitar(p.o / 3, 0.15, 1);
    }
    if (p.z === ZONA.TALLER) obreros[p.c ?? 0] += p.o * rinde(p) * (p.dn?.humos ? 0.9 : 1);
  }
  const fluidez = 1 - 0.35 * P.trafico.atasco, mundo = P.mundo;
  RAMOS.forEach((R, k) => {
    let lleno = 1;
    for (const [b, v] of Object.entries(R.gasta)) { pide[b] += obreros[k] * v; if (BIENES[b].fuera) lleno = Math.min(lleno, P.mod(b, 1)); }
    hace[R.id] = obreros[k] * R.hace * lleno * fluidez * P.mod('fabrica', 1);
  });
  const deFuera = comarcas(P), propio = { ...hace }; for (const b in deFuera) hace[b] += deFuera[b];
  P.comercioExterior = {}; P.aduana = 0;
  let ventaFuera = 0, compraFuera = 0;
  let mares = conPuerto(P) ? aforo(P).total * 0.4 : 0; // parte de lo que se compra fuera llega por mar y no llena las carreteras
  const precioFuera = {}, sobra = {}, uso = { camion: 0, tren: 0, barco: 0, avion: 0, entraMar: 0 }, trae = traer(P, P.uso), vias = trae < 0.3 ? 'tren' : 'camion';
  for (const [b, B] of Object.entries(BIENES)) {
    precioFuera[b] = B.base * mundo[b] * P.mod(`mundo_${b}`, 1); const falta = Math.max(0, pide[b] - hace[b]);
    if (!B.fuera) sobra[b] = Math.max(0, hace[b] - pide[b]) * fluidez; { const mar = Math.min(falta * 0.35, mares); mares -= mar; uso.entraMar += mar; uso[vias] += falta - mar; }
  }
  const sale = vender(P, sobra, precioFuera, uso);
  for (const [b, B] of Object.entries(BIENES)) {
    const fuera = precioFuera[b], ar = P.comercio.aranceles[CLASE[b]] / 100, compra = (fuera * (B.fuera ? 0.9 : 1.32) + trae) * (1 + ar), S = sale[b], casa = P.comercio.casa.includes(b);
    const venta = casa ? fuera * 0.35 : S?.t ? S.dinero / S.t : fuera * (b === 'hortaliza' ? 0.55 : 0.85);
    const precio = B.fuera ? compra : B.base * limitar(((pide[b] + 3) / (hace[b] + 3)) ** 0.55, 0.45, 1.9);
    P.precios[b] += (limitar(precio, Math.min(venta, compra), compra) - P.precios[b]) * 0.3;
    const llega = Math.max(0, pide[b] - hace[b]), cobrado = S?.dinero ?? 0;
    P.comercioExterior[b] = { hace: hace[b], pide: pide[b], llega, sale: S?.t ?? 0, pagado: llega * compra, cobrado };
    ventaFuera += cobrado; compraFuera += llega * compra; P.aduana += llega * fuera * ar;
    mundo[b] = limitar(mundo[b] + (P.azar() - 0.5) * [0.02, 0.05, 0.095][P.complejidad] + (1 - mundo[b]) * 0.07, 0.7, 1.4);
  }
  P.valorComarcas = Object.entries(deFuera).reduce((s, [b, v]) => s + v * P.precios[b], 0);
  const vale = (b, u) => u * P.precios[b];
  P.valorHuerta = CULTIVOS.reduce((s, b) => s + vale(b, propio[b]), 0);
  P.valorRamo = RAMOS.map((R, k) => vale(R.id, propio[R.id]) - Object.entries(R.gasta).reduce((s, [b, v]) => s + vale(b, obreros[k] * v), 0));
  P.valorTaller = P.valorRamo.reduce((a, b) => a + b, 0);
  P.exporta = ventaFuera; P.importa = compraFuera;
  // PIB: lo que añade cada actividad en un año
  const tiendas = Math.min(c.comercio * cubre(P, MEZCLA.comercio), c.pob * 0.16);
  P.sectores = { Huerta: P.valorHuerta, Industria: P.valorTaller, Comercios: tiendas * (c.comercio ? c.caja / c.comercio : 1) * 6.4 * P.mod('ventas', 1) * (1 + Math.min(0.12, (P.expats?.n ?? 0) / Math.max(1, P.pob) * 1.4)), ...(c.oficina ? { Oficinas: Math.min(c.oficina, quierenDespacho(P) * 1.15) * (c.despacho / c.oficina) * cubre(P, MEZCLA.despacho) * 8.2 * P.mod('oficinas', 1) } : {}), 'Servicios y administración': (c.servicio + c.otros) * cubre(P, MEZCLA.servicio) * 5.4, Obras: c.obra * P.cubierto[0] * 5, Alquileres: c.renta * 0.32 * P.alquiler, Turismo: P.mod('turismo', 0) * 1.5 };
  const pib = (Object.values(P.sectores).reduce((a, b) => a + Math.max(0, b), 0) * 12) / 1000 * P.productividad();
  P.pib += (pib - P.pib) * 0.35; // en millones de pesetas al año
  P.pibCap = P.pob > 20 ? (P.pib * 1e6) / P.pob : 0;
}

/** Lo que cuesta al mes una norma o una ayuda, en el nivel que se pregunte. */
export const costeNorma = (P, k, nivel = P.leyes[k]) => P.pob * (LEYES[k].coste?.[nivel] ?? 0) * P.productividad();

/** Lo que deja al mes un negocio del Ayuntamiento. El segundo del mismo tipo ya gana menos: se quitan clientes. */
export function ganaUno(P, k, p) { const S = p ? ser(p) : SERVICIOS[k]; if (!S.gana) return 0; const n = Math.max(1, P.sedes[k] ?? 1); return S.gana * (S.gasta ? 1 : limitar(P.pob / S.para, 0.12, 1.5)) * (S.de === 'turismo' ? limitar(0.35 + P.mod('turismo', 0) / 260, 0.35, 1.7) : 1) * (S.gasta ? limitar(0.55 + (P.anyo() - 1995) * 0.02, 0.5, 1.4) : 1) * (1 + (P.anyo() - 1964) * 0.012) / (1 + (n - 1) * 0.35); }

/** Lo que dejan entre todos, con sus mejoras. */
const negocios = (P) => { let s = 0; for (const p of P.red.parcelas.values()) if (p.sv && p.n && ser(p).gana) s += ganaUno(P, p.sv, p); return s; };

export function cuentas(P) {
  const c = P.cuenta, I = P.impuestos, e = {}, g = {};
  const cobro = P.mod('recaudacion', 1) * (1 + (P.productividad() - 1) * 0.35);
  e.Viviendas = c.renta * 1.35 * (I.vivienda / 100) * cobro * (1 - Math.max(0, P.paro - 4) / 130);
  e.Comercios = P.sectores.Comercios * 0.9 * (I.comercio / 100) * cobro * (1 - 0.4 * P.trafico.atasco);
  if (P.sectores.Oficinas) e.Oficinas = P.sectores.Oficinas * 0.9 * (I.comercio / 100) * cobro;
  if (P.expats?.n > 5) { e['Vecinos de fuera'] = P.expats.n * 0.11 * (I.vivienda / 9) * cobro; const t = P.pob * TRATO[P.expats.trato].coste * P.productividad(); if (t) g['Trato a los de fuera'] = t; }
  if (P.grandes?.gasto > 0.5) g['Grandes obras'] = P.grandes.gasto;
  if (P.cuatro?.gasto > 0.5) g['El Plan'] = P.cuatro.gasto;
  if (P.albufera?.mia != null) { if (P.albufera.ingreso > 0.5) e['Barcas y pesca'] = P.albufera.ingreso; g['La Albufera'] = P.albufera.gasto; }
  if (P.vuelos?.coste > 0.5) g.Aerolíneas = P.vuelos.coste;
  e.Talleres = Math.max(0, P.valorTaller) * 0.95 * (I.taller / 100) * cobro;
  e.Huerta = P.valorHuerta * 0.5 * (I.huerta / 100) * cobro;
  e.Puerto = P.exporta * 0.009 * P.mod('puerto', 1) + tasas(P);
  if (P.aduana > 0) e.Aduana = P.aduana * cobro;
  if (P.valorComarcas > 0) e.Comarcas = P.valorComarcas * 0.05 * cobro;
  e['Dinero de Madrid'] = P.asignacion() + P.mod('ayuda', 0);
  const negocio = negocios(P); if (negocio) e['Negocios propios'] = negocio;
  if (P.fuera.vende > 1) e['Luz vendida'] = P.fuera.vende * precioLuz(P); if (P.fuera.compra > 1) g['Luz de fuera'] = P.fuera.compra * precioLuz(P) * RECARGO;
  if (P.sedes.politecnica && P.ciencia.gente > 0.5) g['Investigación'] = nomina(P);
  if (P.mod('turismo', 0)) e.Turismo = P.mod('turismo', 0);
  g.Ayuntamiento = (60 + c.pob * 0.068) * (1 + 0.02 * (P.anyo() - 1964)); // los sueldos suben cada año
  if (c.pob > 2500) g['Limpieza y luces'] = (c.pob * 0.15 * (c.pob - 2500)) / (c.pob + 2000); // un pueblo se apaña; una ciudad, no
  const bienestar = Math.max(0, Math.min(1, (P.anyo() - 1977) / 12)); if (bienestar) g['Colegios y médicos'] = c.pob * 0.085 * bienestar; // con la democracia la gente pide lo que no tenía
  g.Calles = 0;
  for (const t of P.red.tramos.values()) if (t.tipo && (t.tipo !== 4 || P.red.esMio((P.red.nodos.get(t.a).x + P.red.nodos.get(t.b).x) / 2, (P.red.nodos.get(t.a).y + P.red.nodos.get(t.b).y) / 2))) g.Calles += t.largo * TIPOS[t.tipo].cuidado * (t.puente ? 2.5 : t.alto ? CUIDADO_NIVEL(t.nivel || 1) : 1);
  g.Servicios = 0; g['Agua y luz'] = 0;
  for (const p of P.red.parcelas.values()) if (p.z === ZONA.SERVICIO) { const S = ser(p); if (S.basura && g['Limpieza y luces']) g['Limpieza y luces'] *= 0.88; if (S.grupo) g['Agua y luz'] += S.mes; else g.Servicios += S.mes * P.mod('servicios', 1); }
  if (P.carbon.pago) g['Carbón'] = P.carbon.pago;
  if (P.sitios.parking?.length) g.Aparcamientos = P.sitios.parking.length * PARKING.mes;
  g.Autobuses = P.lineas.reduce((s, l) => s + (l.paradas.length > 1 && !l.tipo ? l.buses * 38 + l.paradas.length * 4 : 0), 0);
  const railes = P.lineas.reduce((s, l) => s + (l.paradas.length > 1 && l.tipo ? l.buses * TRANSPORTE[l.tipo].unidad + (largoLinea(P, l) / 1000) * TRANSPORTE[l.tipo].mes : 0), 0); if (railes) g['Metro y tranvía'] = railes;
  if (P.capitulos.includes('orden') && costeOrden(P)) g['Policía y barrios'] = costeOrden(P);
  if (P.distritos.length) g.Distritos = costeDistritos(P);
  e.Billetes = Math.min((g.Autobuses + railes) * 0.8, P.trafico.bus * 0.16);
  g.Ministros = P.sueldos();
  if (P.apoyo) g['Ayuda a la industria'] = APOYO.mes;
  if (costeLineas(P)) g['Barcos y camiones'] = costeLineas(P);
  g.Préstamos = P.prestamos.reduce((s, p) => s + p.cuota, 0);
  if (P.leyes.cuidado) g['Flores y música'] = costeNorma(P, 'cuidado');
  const ayudas = Object.keys(LEYES).filter((k) => LEYES[k].ayuda).reduce((s, k) => s + costeNorma(P, k), 0); if (ayudas) g['Ayudas'] = ayudas;
  if (P.mod('gasto', 0)) g['Medidas políticas'] = P.mod('gasto', 0);
  const cepillo = independiente(P) ? 0 : Math.max(0, parado(P) - 0.15) * 26 * Object.values(e).reduce((a, b) => a + b, 0) * 0.03; if (cepillo > 1) g['Madrid pasa el cepillo'] = cepillo; // la caja que no se usa acaba en otra
  P.entradas = e; P.gastos = g;
  P.saldo = Object.values(e).reduce((a, b) => a + b, 0) - Object.values(g).reduce((a, b) => a + b, 0);
  P.dinero += P.saldo;
  for (const p of P.prestamos) p.meses--;
  P.prestamos = P.prestamos.filter((p) => p.meses > 0);
}
