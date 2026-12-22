// Dinero, mercancías y empleo. Los importes van en miles de pesetas; los precios son del juego, no históricos.
import { TIPOS, ZONA } from './red.js';
import { carga, coberturaBus, nodoDe } from './trafico.js';

const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
export const CABEN = [0, 20, 56, 120];
// clase de vivienda: barata, normal y cara
export const CLASES_CASA = [
  { nombre: 'Barata', cabe: 1.35, ritmo: 1.8, renta: 0.7, calidad: -9 },
  { nombre: 'Normal', cabe: 1, ritmo: 1, renta: 1, calidad: 0 },
  { nombre: 'Cara', cabe: 0.65, ritmo: 0.65, renta: 2, calidad: 6 },
];
export const caben = (p) => Math.round(CABEN[p.n] * CLASES_CASA[p.e ?? 1].cabe);
export const EMPLEO = { 2: [0, 10, 22, 44], 3: [0, 18, 36, 70], 4: [0, 4, 4, 4] };
export const BIENES = {
  hortaliza: { nombre: 'Hortalizas', base: 4 },
  naranja: { nombre: 'Naranjas', base: 6 },
  chufa: { nombre: 'Chufa', base: 7 },
  arroz: { nombre: 'Arroz', base: 5 },
  madera: { nombre: 'Madera', base: 3 },
  mueble: { nombre: 'Muebles', base: 20 },
};
export const CULTIVOS = ['hortaliza', 'naranja', 'chufa', 'arroz'];
export const LINDE_ARROZ = -1100; // al sur de aquí el agua de la Albufera permite el arroz
export const SERVICIOS = {
  escuela: { nombre: 'Escuela', coste: 1400, mes: 62, empleo: 22, radio: 480, da: 11, texto: 'Mejora los barrios a menos de 480 m.' },
  ambulatorio: { nombre: 'Ambulatorio', coste: 1700, mes: 74, empleo: 26, radio: 620, da: 9, texto: 'Mejora los barrios a menos de 620 m.' },
  parque: { nombre: 'Jardín de barrio', coste: 300, mes: 10, empleo: 2, radio: 230, da: 7, texto: 'Sube el valor del suelo a su alrededor.' },
  mercado: { nombre: 'Mercado de barrio', coste: 1100, mes: 26, empleo: 30, radio: 420, da: 6, texto: 'Da salida a la huerta y abarata la compra.' },
  politecnica: { nombre: 'Escuela Politécnica', coste: 9000, mes: 210, empleo: 160, radio: 900, da: 8, unica: true, pide: 'politecnico', texto: 'Trae estudiantes y vecinos de clase media.' },
};

export function calcularBarrios(P) {
  const { red } = P, servicios = [], talleres = [], bus = coberturaBus(P);
  const nube = P.mod('humo', 1);
  let v = 0, vivos = 0, sq = 0;
  const zonas = new Map(), sitio = (p) => `${Math.round(p.x / 150)},${Math.round(p.y / 150)}`; // cómo es la vivienda de alrededor
  for (const p of red.parcelas.values()) {
    if (p.z === ZONA.VIVIENDA && p.n) { const k = zonas.get(sitio(p)) ?? [0, 0]; k[0] += (p.e ?? 1) - 1; k[1]++; zonas.set(sitio(p), k); }
    if (p.z === ZONA.SERVICIO && p.n) servicios.push(p);
    if (p.z === ZONA.TALLER && p.n) talleres.push(p);
  }
  const { hitos, casco } = P.red.mapa, comida = P.precios.hortaliza / BIENES.hortaliza.base - 1;
  for (const p of red.parcelas.values()) {
    if (p.z === ZONA.HUERTA || p.f) { p.v = 0.15; continue; }
    const t = red.tramos.get(p.t), centro = Math.min(Math.hypot(p.x - casco[0], p.y - casco[1]), P.hechos.includes('mercado') ? Math.hypot(p.x - hitos.mercado[0], p.y - hitos.mercado[1]) - 300 : Infinity);
    let da = 0, verde = 0;
    const visto = {};
    for (const s of servicios) {
      const S = SERVICIOS[s.sv], d = Math.hypot(p.x - s.x, p.y - s.y);
      if (d < S.radio && !visto[s.sv]) { visto[s.sv] = 1; da += S.da; if (s.sv === 'parque') verde = 1; }
    }
    let humo = 0;
    for (const w of talleres) if (Math.abs(p.x - w.x) < 170 && Math.abs(p.y - w.y) < 170) humo = Math.min(6, humo + (w.d === 3 ? 1.6 : 0.8) * nube);
    const ruido = limitar(carga(t) * 13, 0, 18) * P.mod('ruido', 1) + humo * 2.2, linea = (bus.get(nodoDe(red, p)) ?? 0) * 7;
    p.da = da; p.ruido = ruido;
    p.v = limitar(0.62 - centro / 4200 + da / 95 + verde * 0.07 + linea / 90 - ruido / 80 + (zonas.has(sitio(p)) ? (zonas.get(sitio(p))[0] / zonas.get(sitio(p))[1]) * 0.13 : 0) + P.mod('valor', 0), 0.05, 1);
    const q = 51 - Math.max(0, P.pob - 6000) / 1500 + da + linea - ruido - (P.impuestos.vivienda - 9) * 2.2 - Math.max(0, P.paro - 5) * 0.75 - limitar(comida, -0.4, 0.8) * 16
      - Math.max(0, P.trafico.media - 200) * 0.03 + P.mod('calidad', 0) - (p.dano ? 18 : 0) + (p.z === ZONA.VIVIENDA ? CLASES_CASA[p.e ?? 1].calidad : 0);
    p.q += (limitar(q, 0, 100) - p.q) * 0.35;
    if (p.z === ZONA.VIVIENDA && p.n) { v += p.v; sq += p.q * p.o; vivos += p.o; }
  }
  P.calidad = vivos ? sq / vivos : 50;
}

/** Cuentas de la población y de la demanda. */
export function contar(P) {
  const c = { pob: 0, cabe: 0, comercio: 0, taller: 0, huerta: 0, servicio: 0, puestos: 0, lotesHuerta: 0, media: 0, casas: 0, renta: 0 };
  for (const p of P.red.parcelas.values()) {
    if (!p.n) continue;
    if (p.z === ZONA.VIVIENDA) { c.pob += p.o; c.cabe += caben(p); c.casas++; c.renta += p.o * CLASES_CASA[p.e ?? 1].renta * (0.75 + p.v * 0.5); if (p.e === 2) c.media += p.o; }
    else if (p.z === ZONA.SERVICIO) c.servicio += SERVICIOS[p.sv].empleo;
    else { const e = EMPLEO[p.z][p.n]; c[['', '', 'comercio', 'taller', 'huerta'][p.z]] += e; if (p.z === ZONA.HUERTA) c.lotesHuerta += p.f ? 1 : 0.6; }
  }
  c.puestos = c.comercio + c.taller + c.huerta + c.servicio + Math.round((150 + c.pob * 0.075) * P.mod('empleo', 1)); // ayuntamiento, obras, estación y puerto
  c.activos = c.pob * 0.38;
  P.cuenta = c;
  P.pob = Math.round(c.pob);
  P.paro = c.activos ? limitar((1 - c.puestos / c.activos) * 100, 1.5, 60) : 0;
  const falta = c.activos ? c.puestos / c.activos - 0.93 : 0.5, vacias = c.cabe ? 1 - c.pob / c.cabe : 0;
  P.demanda = {
    vivienda: limitar(falta * 260 + (P.calidad - 42) * 1.1 + P.mod('demandaV', 0) + 16 - vacias * 230, -100, 100),
    comercio: limitar(((c.pob * 0.155 * P.mod('ventas', 1)) / Math.max(40, c.comercio) - 1) * 170 - (P.impuestos.comercio - 9) * 4, -100, 100),
    taller: limitar((P.precios.mueble / BIENES.mueble.base - (P.precios.madera / BIENES.madera.base) * 0.45 - 0.42) * 210 + (P.paro - 5) * 2 - (P.impuestos.taller - 9) * 5 + P.mod('demandaT', 0), -100, 100),
    huerta: limitar(((P.precios.hortaliza / 4 + P.precios.naranja / 6 + P.precios.chufa / 7) / 3 - 0.78) * 190 - (P.impuestos.huerta - 6) * 4 + P.mod('demandaH', 0), -100, 100),
  };
}

/** Con qué altura se construye la primera vez, según la densidad de la zona y el valor del suelo. */
const primera = (p) => (p.z === ZONA.HUERTA ? 1 : p.d >= 3 && (p.v > 0.32 || p.e === 0) ? 3 : p.d >= 2 && (p.v > 0.2 || p.e === 0) ? 2 : 1);
const ritmo = (p) => (p.z === ZONA.HUERTA ? 0.2 : (0.11 / (0.7 + 0.3 * p.obra)) * (p.z === ZONA.VIVIENDA ? CLASES_CASA[p.e ?? 1].ritmo : 1));

export function crecer(P) {
  const { red, demanda: D } = P, orden = [...red.parcelas.values()], plazo = P.mod('obras', 1), permiso = P.mod('alturas', 0) ? 1 : 0;
  let cupo = { 1: Math.max(0, D.vivienda) / 9, 2: Math.max(0, D.comercio) / 16, 3: Math.max(0, D.taller) / 18, 4: Math.max(0, D.huerta) / 9 };
  const inicio = Math.floor(P.azar() * orden.length);
  for (let k = 0; k < orden.length; k++) {
    const p = orden[(inicio + k) % orden.length];
    if (p.obra) {
      p.p += ritmo(p) * plazo;
      if (p.p >= 1) { p.p = 0; p.n = p.obra; p.obra = 0; P.cambiadas.add(p.id); } else if (Math.floor(p.p * 3) !== Math.floor((p.p - ritmo(p) * plazo) * 3)) P.cambiadas.add(p.id);
      continue;
    }
    if (!p.z) continue;
    if (p.dano) { p.dano--; if (!p.dano) P.cambiadas.add(p.id); continue; }
    if (p.z !== ZONA.SERVICIO && cupo[p.z] > 0) {
      if (!p.n) {
        if (P.azar() < (p.z === ZONA.HUERTA ? 0.3 : 0.12 + p.v * 0.35)) {
          p.obra = primera(p); p.p = 0; cupo[p.z] -= p.z === ZONA.VIVIENDA ? CABEN[p.obra] / 40 : p.obra / 1.5;
          if (p.z === ZONA.HUERTA) p.c = elegirCultivo(P, p);
          P.cambiadas.add(p.id);
        }
      } else if (p.z !== ZONA.HUERTA && p.n < Math.min(3, (p.d ?? 1) + permiso) && p.o >= (p.z === ZONA.VIVIENDA ? caben(p) : EMPLEO[p.z][p.n]) * 0.86 && P.azar() < 0.05 * p.v) {
        if (p.n === 1 ? p.v > 0.3 : p.v > 0.42) { p.obra = p.n + 1; p.p = 0; cupo[p.z] -= 1.5; P.cambiadas.add(p.id); }
      }
    }
    if (!p.n) continue;
    // la gente llega o se va poco a poco
    if (p.z === ZONA.VIVIENDA) {
      const gana = limitar((p.q - 14) / 34, 0, 1) * limitar(1.18 - Math.max(0, P.paro - 11) * 0.028, 0.35, 1), meta = caben(p) * gana;
      p.o = Math.max(0, p.o + (meta - p.o) * (meta > p.o ? 0.045 : 0.02));
    } else if (p.z !== ZONA.SERVICIO) {
      const mano = P.cuenta.puestos ? limitar(P.cuenta.activos / P.cuenta.puestos, 0.35, 1) : 1, marcha = p.z === ZONA.HUERTA ? 1 : limitar(1 + D[p.z === 2 ? 'comercio' : 'taller'] / 160, 0.35, 1);
      p.o += (EMPLEO[p.z][p.n] * mano * marcha - p.o) * 0.08;
    } else p.o = SERVICIOS[p.sv].empleo;
  }
}

export function elegirCultivo(P, p) {
  const w = CULTIVOS.map((c) => c === 'arroz' && p.y > LINDE_ARROZ ? 0 : Math.max(0.05, P.precios[c] / BIENES[c].base - 0.45) * (c === 'chufa' ? 0.35 : c === 'arroz' ? 2.4 : c === 'naranja' ? 0.9 : 1));
  let k = P.azar() * w.reduce((a, b) => a + b, 0);
  return w.findIndex((v) => (k -= v) <= 0);
}

export function mercado(P) {
  const hace = { hortaliza: 0, naranja: 0, chufa: 0, arroz: 0, madera: 0, mueble: 0 }, c = P.cuenta;
  let obreros = 0;
  for (const p of P.red.parcelas.values()) {
    if (!p.n || p.dano) continue;
    if (p.z === ZONA.HUERTA) {
      if (P.azar() < 0.012) { const n = elegirCultivo(P, p); if (n !== p.c) { p.c = n; P.cambiadas.add(p.id); } }
      hace[CULTIVOS[p.c ?? 0]] += (p.f ? 10 : 6) * P.mod('cosecha', 1) * limitar(p.o / 4, 0.3, 1);
    }
    if (p.z === ZONA.TALLER) obreros += p.o;
  }
  const fluidez = 1 - 0.35 * P.trafico.atasco, mundo = P.mundo;
  const pide = { hortaliza: c.pob * 0.028, naranja: c.pob * 0.006, chufa: c.pob * 0.004 * P.mod('horchata', 1), arroz: c.pob * 0.011, madera: obreros * 0.42, mueble: c.pob * 0.0045 };
  const llegaMadera = pide.madera * P.mod('madera', 1);
  hace.madera = llegaMadera;
  hace.mueble = obreros * 0.2 * Math.min(1, llegaMadera / Math.max(1, pide.madera)) * fluidez * P.mod('mueble', 1);
  P.comercioExterior = {};
  let ventaFuera = 0, compraFuera = 0;
  for (const [b, B] of Object.entries(BIENES)) {
    const fuera = B.base * mundo[b], compra = b === 'madera' ? fuera : fuera * 1.4, venta = b === 'madera' || b === 'hortaliza' ? fuera * 0.55 : fuera * 0.92 * fluidez;
    const precio = B.base * limitar(((pide[b] + 6) / (hace[b] + 6)) ** 0.55, 0.45, 1.9);
    const meta = limitar(precio, venta, compra);
    P.precios[b] += (meta - P.precios[b]) * 0.3;
    const balance = hace[b] - pide[b];
    // la madera viene toda de fuera; de lo demás se compra lo que falta y se vende lo que sobra
    const llega = b === 'madera' ? llegaMadera : Math.max(0, -balance), sale = b === 'madera' ? 0 : Math.max(0, balance);
    P.comercioExterior[b] = { hace: b === 'madera' ? 0 : hace[b], pide: pide[b], llega, sale, pagado: llega * compra, cobrado: sale * venta };
    ventaFuera += sale * venta; compraFuera += llega * compra;
    mundo[b] = limitar(mundo[b] + (P.azar() - 0.5) * 0.06 + (P.mod('mundo_' + b, 1) - mundo[b]) * 0.07, 0.55, 1.9);
  }
  P.valorHuerta = CULTIVOS.reduce((s, b) => s + hace[b] * P.precios[b], 0);
  P.valorTaller = hace.mueble * P.precios.mueble - llegaMadera * P.precios.madera;
  P.exporta = ventaFuera; P.importa = compraFuera;
}

export function cuentas(P) {
  const c = P.cuenta, I = P.impuestos, e = {}, g = {};
  const cobro = P.mod('recaudacion', 1);
  e.Viviendas = c.renta * 0.98 * (I.vivienda / 100) * cobro * (1 - Math.max(0, P.paro - 4) / 130);
  e.Comercios = c.comercio * 4.1 * (I.comercio / 100) * cobro * P.mod('ventas', 1) * (1 - 0.4 * P.trafico.atasco) * limitar(1 + P.demanda.comercio / 200, 0.5, 1.2);
  e.Talleres = Math.max(0, P.valorTaller) * 0.75 * (I.taller / 100) * cobro;
  e.Huerta = P.valorHuerta * 0.2 * (I.huerta / 100) * cobro;
  e.Puerto = P.exporta * 0.0075 * P.mod('puerto', 1);
  e['Dinero de Madrid'] = P.asignacion() + P.mod('ayuda', 0);
  if (P.mod('turismo', 0)) e.Turismo = P.mod('turismo', 0);
  g.Ayuntamiento = (70 + c.pob * 0.076) * (1 + 0.02 * (P.anyo() - 1964)); // los sueldos suben cada año
  g.Calles = 0;
  for (const t of P.red.tramos.values()) g.Calles += t.largo * TIPOS[t.tipo].cuidado * (t.puente ? 2.5 : 1);
  g.Servicios = 0;
  for (const p of P.red.parcelas.values()) if (p.z === ZONA.SERVICIO) g.Servicios += SERVICIOS[p.sv].mes * P.mod('servicios', 1);
  g.Autobuses = P.lineas.reduce((s, l) => s + (l.paradas.length > 1 ? l.buses * 38 + l.paradas.length * 4 : 0), 0);
  e.Billetes = Math.min(g.Autobuses * 0.75, P.trafico.bus * 0.16);
  g.Ministros = P.sueldos();
  g.Préstamos = P.prestamos.reduce((s, p) => s + p.cuota, 0);
  if (P.mod('gasto', 0)) g['Medidas políticas'] = P.mod('gasto', 0);
  P.entradas = e; P.gastos = g;
  P.saldo = Object.values(e).reduce((a, b) => a + b, 0) - Object.values(g).reduce((a, b) => a + b, 0);
  P.dinero += P.saldo;
  for (const p of P.prestamos) p.meses--;
  P.prestamos = P.prestamos.filter((p) => p.meses > 0);
}
