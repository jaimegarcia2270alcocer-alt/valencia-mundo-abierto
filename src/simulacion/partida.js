// Una partida: el estado completo y el paso del tiempo. No sabe nada de dibujar.
import { Red, TIPOS, ZONA } from './red.js';
import { PRECIO_NIVEL } from './niveles.js';
import { calcularTrafico, carga, largoLinea, TRANSPORTE } from './trafico.js';
import { BIENES, calcularBarrios, contar, crecer, cuentas, elegirCultivo, mercado, SERVICIOS } from './economia.js';
import { NIVELES } from './trabajo.js';
import { APOYO, RAMOS } from './industria.js';
import { CAPITULOS, CERRADO, DECADAS, ESPERA_CAPITULO, INICIO, LARGA, LOGROS, PASO, SOLO } from './avance.js';
import { despensa, nuevoComercio } from './comercio.js';
import { calcularVida, cesta } from './vida.js';
import { cerrarLucha, LUCHAS, nuevaLucha, PETICIONES } from './lucha.js';
import { EMPRESAS } from './empresas.js';
import { repartirNormas } from './distritos.js';
import { atadas, gobiernaOtro, parado, topeDeuda, tropezar } from './tropiezos.js';
import { aFamilia, CARTAS, cerrarGente, ECOS, nuevaGente } from './familias.js';
import { cerrarPulso, nuevoPulso } from './pulso.js';
import { mirarRecados, nuevosRecados } from './recados.js';
import { CARTA_MAGNATE, cartaMagnate, cerrarMagnates, responderMagnate } from './magnates.js';
import { cerrarPeriodico, noticia, nuevoPeriodico, reaccion, tono, VENTA } from './prensa.js';
import { cerrarBarrios } from './barrios.js';
import { imprimir, marcar } from './portada.js';
import { bautizar } from './callejero.js';
import { callesBajoVia, ESTACIONES, VIAS, sitioEstaciones, solarEstacion, SUELO } from './vias.js';
import { cerrarOrden, costeOrden, DISTURBIOS, efectosOrden, nuevoOrden } from './orden.js';
import { avanzarMejoras, cargarMejoras, guardarMejoras } from './mejoras.js';
import { AZAR_CAJA } from './caja.js';
import { AZAR_CARBON, cerrarCarbon, nuevoCarbon } from './carbon.js';
import { aPlan, AZAR_PLAN, cerrarPlan, nuevoPlan } from './plan.js';
import { aGrande, AZAR_GRANDES, cerrarGrandes, nuevasGrandes, reservar } from './grandes.js';
import { AZAR_FUTURO, FECHAS_2 } from './historia.js';
import { FECHAS_4 } from './historia2.js';
import { cerrarFuturo, ESTADOS, independiente, nuevoFuturo } from './futuro.js';
import { AUTONOMIA, enMadrid, EXTERIOR, FIESTAS, GRUPOS, LEYES, MAYORIA, MINISTERIOS, MISION, ORDENANZAS, PLAN, PLANES, PROYECTOS, repartirEscanos, VERBENA } from './politica.js';
import { cerrarOpinion, enfado, nuevaOpinion } from './opinion.js';
import { mazo } from './reparto.js';
import { cerrarVuelos, nuevosVuelos } from './aerolineas.js';
import { aLago, AZAR_LAGO, cerrarAlbufera, FECHAS_LAGO, nuevaAlbufera } from './albufera.js';
import { cerrarExpats, nuevosExpats } from './expats.js';
import { TRAMAS } from './tramas.js';
import { AZAR_2, FECHAS_3 } from './sucesos2.js';
import { cerrarCiencia, investigar, nuevaCiencia, pegaTecnica, ponerAlDia, TECNICAS, tecnicaDe } from './ciencia.js';
import { estudiarCable, nuevoTendido, quitarPoste, tender } from './electrica.js';
import { relieve } from './agua.js';
import { acabar, estudiarTierra, falta, fijarRiada, marcarTierra, moverTierra, nuevoRio, seguridad, soltar, tocaRiada } from './riadas.js';
import { AZAR, crecidaDelTuria, FECHAS, fallas, riada } from './sucesos.js';

export const VERSION = 5, SEMANAS = 4, MUERTE = 1975 * 12 + 11, VOTACION = 1977 * 12 + 5;
const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
export const PRECIO_ZONA = { 1: 3, 2: 4, 3: 5, 4: 1, 6: 7 };
export const PRECIO_CAMPO = { justo: 45, poco: 14 }; // lo que se paga por expropiar un campo
export const PRECIO_CRUCE = { 1: 120, 2: 350 }; // semáforo y rotonda
export const PRECIO_PEATONAL = 2.4; // quitar el asfalto y poner losa, árboles y bancos
export const PRECIO_BICI = 0.7; // miles de pesetas por metro
export const PRECIO_MURO = { derribar: 160, rehabilitar: 1500 }, PRECIO_VELLA = { dinero: 3800, puntos: 18 };
const CALMA = 16; // meses sin sucesos al azar al empezar

const TODAS = [...FECHAS, ...FECHAS_2, ...FECHAS_3, ...FECHAS_4, ...FECHAS_LAGO];
const LLEVADERA = { carga: 1.7, compra: 0.96, flete: 0.9 }; // en «Sencilla», el transporte se arregla solo
/** Edificios que llegan con un capítulo y no con un logro. */
export const CON = { tanque: 'rio', inundable: 'rio', enlace: 'redluz', poste: 'redluz', zona6: 'oficinas', laboratorio: 'ciencia', parquec: 'ciencia' };
const VIEJOS = new Set(['droga', 'comida', 'colocar']); // cosas de otra época


export class Partida {
  constructor(mapa, semilla = 57) {
    this.red = new Red(mapa);
    Object.assign(this, {
      semilla, cuna: semilla, vuelos: nuevosVuelos(), albufera: nuevaAlbufera(), grandes: nuevasGrandes(), cuatro: nuevoPlan(), carbon: nuevoCarbon(), recados: nuevosRecados(), expats: nuevosExpats(), estaciones: {}, opinion: nuevaOpinion(), cabecera: null, semana: 0, avance: 0, compas: 0, inercia: 0, empuje: 0, planes: {}, decada: 0, puntos: { desarrollo: 4, politica: 10, sociedad: 6 }, gastado: { desarrollo: 0, politica: 0, sociedad: 0 }, logros: [], quieto: 0, dinero: 3000, saldo: 0, corrupcion: 0, madrid: 62, nombre: 'Amadeo Cuñat', epoca: 1, tutorial: 0, libre: false, rio: nuevoRio(), ciencia: nuevaCiencia(), tendido: nuevoTendido(), fuera: { compra: 0, vende: 0 }, sedes: {}, sumas: { ciencia: 0, crimen: {}, malestar: {} }, efectos: [], tierra: {}, crecida: null, oposicion: null, intervenida: 0, rescates: 0, tropiezos: [], golpe: null, gente: nuevaGente(), pulso: nuevoPulso(), memoria: {}, portadas: [], marca: null, cola: [],
      impuestos: { vivienda: 9, comercio: 9, taller: 9, huerta: 6 }, prestamos: [], lineas: [], hechos: [], enCurso: null, ordenanzas: [], magnates: {}, ultimoMagnate: -99, carta: null, prensa: [], regalo: null, leyes: { cuidado: 0, pensiones: 0, joven: 0, campo: 0, tienda: 0, empresas: 0, prensa: 0, calle: 0, sindicatos: 0, industria: 1, salario: 0, alquiler: 0, reparto: 0, lengua: 0 }, gabinete: {}, parlamento: null, exterior: { europa: 32, eeuu: 55, catalunya: 50, euskadi: 48 }, viajes: {}, fiestas: [], autonomia: null, tension: 20, mods: [], suceso: null, vistos: {}, malos: 0,
      grupos: { vecinos: 55, comercio: 52, huerta: 50, empresa: 52 }, precios: {}, mundo: {}, historia: [], diario: [],
      trafico: { coches: 0, media: 90, peor: 0, atasco: 0, bus: 0, andando: 0 }, pob: 0, paro: 5, calidad: 50, exporta: 0, importa: 0, comercioExterior: {}, valorHuerta: 0, valorTaller: 0, pib: 0, pibCap: 0, sectores: {}, redes: [],
      sueldo: NIVELES.map((n) => n.base), alquiler: 0.9, cubierto: [0, 0, 0], paroNivel: [0, 0, 0], quieren: [0, 0, 0], apetece: [1, 1, 1], chabolas: [0, 0], sinCasa: 0, sedera: 0, apoyo: null, justo: true, ultimaVotacion: null, ultimaVerbena: -99,
      comercio: nuevoComercio(), empresas: [], distritos: [], cuadros: {}, orden: nuevoOrden(), futuro: nuevoFuturo(), complejidad: 1, moneda: 'peseta', burbuja: 0, quemado: -99, lucha: nuevaLucha(), capitulos: [], ultimoCapitulo: -99, vida: { mediana: 0, media: 0, gini: 0, coste: 100, real: 0, ahogo: 0, gasto: [1, 1, 1], entra: [1, 1, 1], alquiler: [0, 0, 0] }, ventas: [], uso: { camion: 0, tren: 0, barco: 0, avion: 0, barcos: {} },
    });
    for (const [b, B] of Object.entries(BIENES)) { this.precios[b] = B.base; this.mundo[b] = 1; }
    this.base = Object.fromEntries(Object.entries(BIENES).map(([b, B]) => [b, B.base]));
    this.cambiadas = new Set();
  }

  // la influencia de siempre son ahora los puntos de política
  /** Lo que hay que enseñar parando el tiempo. Si coinciden dos cosas, esperan turno. */
  get novedad() { return this.cola[0] ?? null; }
  set novedad(v) { if (v === null) this.cola.shift(); else if (!this.cola.includes(v)) this.cola.push(v); }
  get influencia() { return this.puntos.politica; }

  set influencia(v) { this.puntos.politica = v; }

  static nueva(mapa, semilla) {
    const P = new Partida(mapa, semilla);
    P.red.abierto = true; P.red.enBloque = true; // se trazan todas las calles y las parcelas se reparten al final
    for (const [nombre, tipo, puntos] of mapa.calles) for (const [a, b] of P.red.trozos(puntos)) P.red.construir(...a, ...b, tipo, nombre);
    for (const [nombre, c] of mapa.muralla?.calles ?? []) { // dentro de la muralla solo quedan las calles
      let a = c[0]; for (const b of c.slice(1)) { if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 36 && b !== c.at(-1)) continue; const r = P.red.construir(...a, ...b, 4, nombre); a = r.ok ? [r.b.x, r.b.y] : b; }
    }
    P.red.abierto = P.red.enBloque = false; P.red.repasar([...P.red.tramos.values()]); P.abrirCaminos();
    P.poblar(); P.cabecera = nuevoPeriodico(P);
    calcularTrafico(P); P.asentar();
    marcar(P);
    return P;
  }

  /** Los caminos de fuera de la ciudad: a la Albufera y a la huerta norte. Sus parcelas se marcan al comprar el terreno. */
  abrirCaminos(viejas = false) {
    const { red } = this; red.abierto = red.enBloque = true; let n = 0;
    for (const [nombre, tipo, puntos] of red.mapa.calles) for (const [a, b] of red.trozos(puntos)) if (viejas && Math.hypot(a[0] - red.mapa.casco[0], a[1] - red.mapa.casco[1]) > 1500 && red.cruzaAgua(a, b)) red.construir(...a, ...b, tipo, nombre); // antes estos caminos se cortaban en el cauce nuevo
    for (const [nombre, tipo, puntos] of red.mapa.lejos ?? []) for (const [a, b] of red.trozos(puntos)) if (red.construir(...a, ...b, tipo, nombre).ok) n++;
    red.abierto = red.enBloque = false; red.repasar([], false); this.lejos = 1; return n;
  }

  /** Al comprar terreno por el que ya pasaba un camino, aparecen las parcelas de sus lados. */
  parcelar(bloques) {
    const con = new Set(), S = new Set(bloques), { red } = this; for (const p of red.parcelas.values()) con.add(p.t);
    const l = [...red.tramos.values()].filter((t) => !con.has(t.id) && [t.a, t.b].some((n) => { const q = red.nodos.get(n); return S.has(red.bloque(q.x, q.y).join()); }));
    if (l.length) red.repasar(l);
  }

  asentar() { repartirNormas(this); calcularBarrios(this); contar(this); mercado(this); calcularVida(this); const d = this.dinero; cuentas(this); this.dinero = d; }

  azar() { // mulberry32: la misma semilla da siempre la misma partida
    let t = (this.semilla = (this.semilla + 0x6d2b79f5) | 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /** Lo que hay al empezar: campos junto a los caminos y un pozo en la plaza. Ni una casa. */
  poblar() {
    const [mx, my] = this.red.mapa.casco, plaza = [...this.red.tramos.values()].find((t) => t.tipo);
    for (const p of this.red.parcelas.values()) {
      const d = Math.hypot(p.x - mx, p.y - my), mio = this.red.esMio(p.x, p.y);
      if (this.red.intramuros(p.x, p.y)) continue;
      if (p.t !== plaza.id && this.azar() < (mio ? 0.3 : d < 1700 ? 0.5 : 0.12)) Object.assign(p, { z: ZONA.HUERTA, n: 1, c: elegirCultivo(this, p) });
    }
    const pozo = [...this.red.parcelas.values()].filter((p) => p.t === plaza.id && !p.f).sort((a, b) => Math.hypot(a.x + 2150, a.y + 420) - Math.hypot(b.x + 2150, b.y + 420))[0];
    Object.assign(pozo, { z: ZONA.SERVICIO, sv: 'pozo', n: 1 });
  }

  // ---- consultas ----
  /** Meses vividos en la ciudad. La historia va aparte: avanza al gastar puntos. */
  luna() { return Math.floor(this.semana / SEMANAS); }
  /** El mes de la historia. */
  mes() { return INICIO + this.avance; }
  anyo() { return Math.floor(this.mes() / 12); }
  fecha() { return `${this.anyo()}`; }
  /** Parte de la década ya recorrida, de 0 a 1: hay que gastar puntos de los tres tipos. */
  progreso() { const m = DECADAS[this.decada].meta, k = Object.keys(m); return k.reduce((s, x) => s + Math.min(1, this.gastado[x] / m[x]), 0) / k.length; }
  /** Hasta qué mes puede llegar la historia con lo gastado. */
  tope() { const D = DECADAS[this.decada]; return D.desde - INICIO + Math.floor(this.progreso() * (D.hasta - D.desde) + 1e-6); }
  gastar(tipo, n) { this.puntos[tipo] -= n; this.gastado[tipo] += n; }
  /** Si algo ya está desbloqueado. Quien pide «todo ya» lo tiene todo. */
  abierto(k) { const T = tecnicaDe(k); if (T) return this.libre || this.ciencia.hechas.includes(T); k = CON[k] ?? k; if (this.complejidad === 0 && SOLO.has(k)) return false; if (CAPITULOS.some((c) => c.id === k)) return this.libre || this.capitulos.includes(k); return this.libre || !CERRADO.has(k) || LOGROS.some((l) => l.abre.includes(k) && this.logros.includes(l.id)); }
  gastoDe(l) { return cesta(this, l); }
  despensa() { return despensa(this); }
  regimen() { const m = this.mes(); return m < MUERTE ? 'tecnocracia' : m < VOTACION || !this.parlamento ? 'transicion' : 'democracia'; }
  /** Dinero que manda Madrid para arrancar la Zona: baja cada mes hasta desaparecer, y antes si no avanzas. */
  asignacion() { return Math.max(0, 230 - this.luna() * 1.9) * (this.quieto > 60 ? 0.5 : 1); }
  /** De 0 a 100: lo que la Zona ingresa por sí misma. Decide cuánto pesa al negociar con Madrid. */
  riqueza() { return limitar((Object.entries(this.entradas).reduce((s, [k, v]) => s + (k === 'Dinero de Madrid' ? 0 : v), 0)) / 38, 0, 100); }
  /** De 0 a 1: cuánto se queda corta la Zona frente a lo que la gente espera de quien iba a arreglarlo en cuatro días. */
  /** Con los años se produce más por persona: sube lo que se cobra, el alquiler y lo que recaudas. */
  productividad() { return 1 + 0.018 * limitar(this.anyo() - 1964, 0, 70); }
  retraso() { return limitar(1 - this.pob / (120 + Math.min(this.avance, 168) * 50 + Math.max(0, this.avance - 168) * 12), 0, 1); }
  sueldos() { return Object.entries(this.gabinete).reduce((s, [k, g]) => s + MINISTERIOS[k].gente[g].sueldo, 0); }
  cocheUso() { return (0.32 + 0.032 * Math.min(16, this.anyo() - 1964)) * this.mod('coches', 1); }

  /** Suma (base 0) o multiplica (base 1) lo que aportan proyectos, leyes, ministros, ordenanzas, sucesos y quien mande en Madrid. */
  mod(clave, base) {
    let v = base;
    const junta = (m) => { if (m[clave] !== undefined) v = base ? v * m[clave] : v + m[clave]; };
    for (const h of this.hechos) junta(PROYECTOS[h].m);
    for (const f of this.fiestas) junta(FIESTAS[f].m);
    for (const o of this.ordenanzas) junta(ORDENANZAS[o].m);
    for (const m of this.mods) junta(m.m);
    for (const [k, l] of Object.entries(this.leyes)) if (LEYES[k].m) junta(LEYES[k].m[l]);
    for (const [k, g] of Object.entries(this.gabinete)) junta(MINISTERIOS[k].gente[g].m);
    for (const k of this.empresas) junta(EMPRESAS[k].m);
    for (const m of this.efectos) junta(m); if (clave === 'turismo' && this.vuelos.turismo) v += this.vuelos.turismo;
    if (this.albufera.mia !== null) junta(this.albufera.m);
    junta(this.grandes.m); junta(this.cuatro.m);
    for (const k of this.ciencia.hechas) if (TECNICAS[k].m) junta(TECNICAS[k].m);
    if (!independiente(this)) junta(enMadrid(this.mes()).m);
    junta(ESTADOS[this.futuro.estado].m); if (this.complejidad === 0) junta(LLEVADERA);
    if (this.capitulos.includes('orden')) { const w = efectosOrden(this, clave); if (w !== undefined) v = base ? v * w : v + w; }
    if (this.autonomia) junta(AUTONOMIA[this.autonomia].m);
    for (const [k, x] of Object.entries(EXTERIOR)) if (x.m[clave] !== undefined) { const f = x.m[clave] * (this.exterior[k] / 50 - 1); v = base ? v * (1 + f) : v + f; }
    return v;
  }

  salidas() {
    const s = [], [x0, y0, x1, y1] = this.red.mapa.nucleo ?? this.red.mapa.limite; // por donde la Zona da al resto del mundo: el mapa sigue, pero el comercio sale por aquí
    const borde = (n) => (n.tramos.length === 1 || [[-3690, -386], [-1760, -3090], [-490, 2890]].some(([x, y]) => Math.hypot(n.x - x, n.y - y) < 30)) && !this.red.esMio(n.x, n.y) && (Math.abs(n.x + 3695) < 90 || Math.abs(n.y + 3090) < 90 || Math.abs(n.y - 2890) < 90); // las partidas viejas acababan aquí
    for (const n of this.red.nodos.values()) {
      if (borde(n) || (n.x < x0 + 130 && n.y > y0 && n.y < y1) || (n.y < y0 + 130 && n.y > y0 - 20) || (n.y > y1 - 130 && n.y < y1 + 20) || (n.x > x1 - 130 && n.y > y0 && n.y < y1)) s.push([n.id, 40]);
      else if (Math.hypot(n.x - 3060, n.y + 680) < 80) s.push([n.id, 110 * this.mod('puerto', 1)]);
    }
    return s;
  }

  confianza() { return Object.entries(GRUPOS).reduce((s, [k, g]) => s + g.peso * this.grupos[k], 0); }

  /** Por qué no se puede empezar un proyecto; cadena vacía si se puede. */
  pega(id) {
    const p = PROYECTOS[id];
    if (this.hechos.includes(id)) return 'Hecho';
    if (this.enCurso) return this.enCurso.id === id ? 'En marcha' : 'Ya hay un proyecto en marcha';
    if (p.contra?.some((c) => this.hechos.includes(c))) return 'Elegiste el otro camino';
    if (p.pide?.some((c) => !this.hechos.includes(c))) return `Antes: ${p.pide.filter((c) => !this.hechos.includes(c)).map((c) => PROYECTOS[c].nombre).join(' y ')}`;
    if (p.pideUno && !p.pideUno.some((c) => this.hechos.includes(c))) return `Antes: ${p.pideUno.map((c) => PROYECTOS[c].nombre).join(' o ')}`;
    if (p.cap && !this.abierto(p.cap)) return 'Todavía no toca';
    if (p.desde && this.anyo() < p.desde) return `A partir de ${p.desde}`;
    if (p.pob && this.pob < p.pob) return `Necesitas ${p.pob.toLocaleString('es')} vecinos`;
    if (p.madrid && this.madrid < p.madrid) return `Necesitas una relación con Madrid de ${p.madrid}`;
    if (this.puntos.desarrollo < p.inf) return `Te faltan puntos de desarrollo: ${Math.ceil(p.inf - this.puntos.desarrollo)}`;
    if (this.puntos.politica < this.pactar(p.g)) return 'Te faltan puntos de política para pactar en el Parlamento';
    if (this.dinero < p.dinero) return 'Te falta dinero';
    return '';
  }

  /** Votos a favor de una medida: los tuyos y los de los partidos a los que beneficia. */
  votosPara(g) {
    const e = this.parlamento.escanos, bueno = (k) => (g[k] ?? 0) > 0;
    return e.tuyo + (bueno('vecinos') ? e.vecinos : 0) + (bueno('comercio') || bueno('empresa') ? e.comercio : 0) + (bueno('huerta') ? e.huerta : 0);
  }

  pactar(g) { return this.regimen() === 'democracia' ? Math.max(0, MAYORIA - this.votosPara(g)) * 2 : 0; }

  // ---- órdenes del jugador ----
  empezar(id) {
    if (this.pega(id)) return false;
    this.dinero -= PROYECTOS[id].dinero; this.gastar('desarrollo', PROYECTOS[id].inf); this.gastar('politica', this.pactar(PROYECTOS[id].g));
    this.enCurso = { id, lleva: 0 };
    return true;
  }

  ordenanza(id) {
    if (this.atadas()) return false;
    if (this.ordenanzas.includes(id)) { this.ordenanzas = this.ordenanzas.filter((o) => o !== id); return true; }
    const o = ORDENANZAS[id], inf = o.inf + this.pactar(o.g);
    if (this.influencia < inf || this.ordenanzas.length >= 3) return false;
    this.gastar('politica', inf); this.ordenanzas.push(id); this.efecto(o.g);
    return true;
  }

  gustos(k, nivel) { const L = LEYES[k], a = this.leyes[k]; return Object.fromEntries(['vecinos', 'comercio', 'huerta', 'empresa'].map((g) => [g, (L[g]?.[nivel] ?? 0) - (L[g]?.[a] ?? 0)])); }
  costeLey(k, nivel) { return 10 * Math.abs(nivel - this.leyes[k]) + this.pactar(this.gustos(k, nivel)); }

  ley(k, nivel) {
    if (this.atadas()) return false;
    const c = this.costeLey(k, nivel);
    if (nivel === this.leyes[k] || this.influencia < c) return false;
    const antes = this.leyes[k]; this.gastar('politica', c); this.leyes[k] = nivel; this.contarLey(k, antes, nivel);
    return true;
  }

  /** El periódico cuenta el cambio, y una ayuda justo antes de votar da votos y mala fama. */
  contarLey(k, antes, nivel) {
    const L = LEYES[k], sube = nivel > antes, falta = this.ultimaVotacion === null ? VOTACION - this.mes() : this.ultimaVotacion + 48 - this.mes();
    if (L.ayuda && sube && falta >= 0 && falta <= 8 && this.regalo !== this.ultimaVotacion) {
      this.regalo = this.ultimaVotacion; this.mods.push({ nombre: 'Ayudas antes de votar', meses: 9, m: { votos: 1.07 } }); this.corrupcion = limitar(this.corrupcion + 6, 0, 100);
      return noticia(this, `${L.nombre}: qué casualidad, hay elecciones`, 'La ayuda llega a tiempo de meterla en el mismo sobre que la papeleta. La oposición protesta y pregunta si también es para ellos.', 'politica', 8);
    }
    noticia(this, L.ayuda ? (sube ? `Nueva ayuda: ${L.nombre.toLowerCase()}` : nivel ? `Recorte: ${L.nombre.toLowerCase()}` : `Se acabó: ${L.nombre.toLowerCase()}`) : `${L.nombre}: «${L.niveles[nivel].toLowerCase()}»`, L.ayuda && sube ? `${L.textos[nivel]} ${L.empresa?.[nivel] < 0 ? 'Los empresarios preguntan quién lo paga.' : 'Los pequeños preguntan qué hay de lo suyo.'}` : L.textos[nivel], 'politica', 5, `ley-${k}`, 4);
  }

  /** Nombra o cesa a un ministro (quien = null lo cesa). */
  nombrar(k, quien) {
    if (this.atadas()) return false;
    if (this.gabinete[k] === quien) return false;
    if (quien) { if (this.influencia < 6) return false; this.gastar('politica', 6); }
    if (quien) this.gabinete[k] = quien; else delete this.gabinete[k];
    return true;
  }

  pegaFiesta(id) {
    const f = FIESTAS[id], falta = f.pide?.filter((k) => !this.fiestas.includes(k)) ?? [];
    return this.fiestas.includes(id) ? 'Desbloqueada' : falta.length ? `Antes: ${falta.map((k) => FIESTAS[k].nombre).join(' y ')}` : this.pob < f.pob ? `Hace falta llegar a ${f.pob.toLocaleString('es', { useGrouping: 'always' })} vecinos` : this.puntos.sociedad < f.inf ? `Te faltan puntos de sociedad: ${Math.ceil(f.inf - this.puntos.sociedad)}` : this.dinero < f.dinero ? 'Te falta dinero' : '';
  }

  fiesta(id) {
    if (this.pegaFiesta(id)) return false;
    const f = FIESTAS[id];
    this.dinero -= f.dinero; this.gastar('sociedad', f.inf); this.fiestas.push(id); this.efecto(f.g);
    this.diario.unshift({ mes: this.mes(), titulo: `Nueva fiesta: ${f.nombre}`, tipo: 'proyecto' });
    return true;
  }

  precioPlan(k) { return Math.round((this.pob * 0.16 * PLANES[k].peso * this.productividad()) / 10) * 10; }
  pegaPlan(k) {
    const m = this.luna(), espera = Math.max(PLAN.espera - (m - Math.max(-99, ...Object.values(this.planes))), PLAN.dura - (m - (this.planes[k] ?? -99)));
    return this.pob < PLAN.pob ? `Con ${PLAN.pob.toLocaleString('es', { useGrouping: 'always' })} vecinos` : espera > 0 ? `En ${espera} ${espera === 1 ? 'mes' : 'meses'}` : this.puntos.desarrollo < PLAN.puntos ? 'Te faltan puntos de desarrollo' : this.dinero < this.precioPlan(k) ? 'Te falta dinero' : '';
  }
  plan(k) {
    if (this.pegaPlan(k)) return false;
    this.dinero -= this.precioPlan(k); this.gastar('desarrollo', PLAN.puntos); this.planes[k] = this.luna();
    this.efecto({ ...PLANES[k].g, mod: [PLANES[k].nombre, PLAN.dura, PLANES[k].m] });
    return true;
  }

  pegaVerbena() { const m = VERBENA.meses - (this.luna() - this.ultimaVerbena); return m > 0 ? `La próxima, en ${m} ${m === 1 ? 'mes' : 'meses'}` : this.puntos.sociedad < VERBENA.puntos ? 'Te faltan puntos de sociedad' : this.dinero < VERBENA.dinero ? 'Te falta dinero' : ''; }

  verbena() {
    if (this.pegaVerbena()) return false;
    this.dinero -= VERBENA.dinero; this.gastar('sociedad', VERBENA.puntos); this.ultimaVerbena = this.luna(); this.efecto({ vecinos: 3, comercio: 2 });
    return true;
  }

  /** Ayuda a un ramo de la industria (null la quita). Cuesta puntos al elegirlo y dinero cada mes. */
  apoyar(id) {
    if (id === this.apoyo) return false;
    if (id) { if (this.puntos.desarrollo < APOYO.puntos) return false; this.gastar('desarrollo', APOYO.puntos); }
    this.apoyo = id;
    return true;
  }

  /** Cada terreno nuevo sale algo más caro. */
  precioTerreno(k) { const V = this.red.vella; if (V.includes(k)) return PRECIO_VELLA; const n = this.red.terrenos.size - 1 - (this.red.terrenos.has(V[0]) ? V.length - 1 : 0) - (this.albufera.mia !== null ? this.red.albufera.length : 0); return { dinero: Math.round(450 * (1 + n * 0.35)), puntos: 8 + n }; }

  pegaTerreno(k) { const c = this.precioTerreno(k), V = this.red.vella, venta = this.red.enVenta(); return V.includes(k) && !this.abierto('vella') ? 'La Ciutat Vella: se abre con 2.200 vecinos' : this.red.albufera.includes(k) ? 'La Albufera va en un solo lote: Economía, Albufera' : !(V.includes(k) ? V.some((v) => venta.has(v)) : venta.has(k)) ? 'Compra terrenos que toquen a los tuyos' : this.dinero < c.dinero ? 'Te falta dinero' : this.puntos.desarrollo < c.puntos ? `Te faltan puntos de desarrollo: ${Math.ceil(c.puntos - this.puntos.desarrollo)}` : ''; }

  comprar(k) {
    if (this.pegaTerreno(k)) return false;
    const c = this.precioTerreno(k), V = this.red.vella;
    this.dinero -= c.dinero; this.gastar('desarrollo', c.puntos); for (const q of V.includes(k) ? V : [k]) this.red.terrenos.add(q);
    this.parcelar(V.includes(k) ? V : [k]);
    if (V.includes(k)) this.logro(LOGROS.find((l) => l.suceso === 'vella'));
    return true;
  }

  /** Tira un trozo de muralla (barato) o lo rehabilita (caro). Devuelve por qué no se puede, o nada. */
  pegaMuro(i, que) {
    const [x, y] = this.red.lienzos[i].pts[1];
    return !this.red.esMio(x, y) ? 'La Ciutat Vella todavía no es tuya' : this.red.muralla[i] === 2 ? 'Ya no queda nada' : que === 'rehabilitar' && this.red.muralla[i] ? 'Ya está rehabilitado' : this.dinero < PRECIO_MURO[que] ? 'Te falta dinero' : '';
  }

  muro(i, que) {
    const mal = this.pegaMuro(i, que); if (mal) return mal;
    this.dinero -= PRECIO_MURO[que]; this.red.obraMuro(i, que === 'derribar' ? 2 : 1);
    if (que === 'rehabilitar') { this.puntos.sociedad += 6; this.grupos.vecinos = limitar(this.grupos.vecinos + 1.5, 0, 100); }
    const M = this.red.muralla;
    if (M.every((m) => m === 1)) this.logro(LOGROS.find((l) => l.suceso === 'muralla'));
    if (M.every((m) => m === 2)) this.diario.unshift({ mes: this.mes(), titulo: 'No queda ni una piedra de la muralla', tipo: 'historia' });
    calcularBarrios(this);
    return '';
  }

  /** Manda una delegación fuera. A Madrid, con Franco, no le hace gracia que viajes por tu cuenta. */
  viajar(k) {
    if (this.pegaViaje(k)) return false;
    this.dinero -= MISION.dinero; this.gastar('politica', MISION.inf); this.viajes[k] = this.luna();
    this.exterior[k] = limitar(this.exterior[k] + MISION.sube, 0, 100);
    if (this.regimen() === 'tecnocracia' && k !== 'eeuu') this.madrid = limitar(this.madrid - 3, 0, 100);
    return true;
  }

  pegaViaje(k) {
    const espera = MISION.meses - (this.luna() - (this.viajes[k] ?? -99));
    return espera > 0 ? `Otra visita en ${espera} ${espera === 1 ? 'mes' : 'meses'}` : this.influencia < MISION.inf ? 'Te faltan puntos de política' : this.dinero < MISION.dinero ? 'Te falta dinero' : '';
  }

  /** Si otro lleva las cuentas: la oposición te ganó o la Zona está intervenida. */
  atadas() { return atadas(this); }
  impuesto(k, v) { if (this.atadas()) return false; const a = this.impuestos[k]; this.impuestos[k] = Math.max(2, Math.min(this.regimen() === 'democracia' ? 12 : 18, v)); if (this.impuestos[k] !== a) this.contarImpuesto(k, this.impuestos[k] > a); return true; }
  contarImpuesto(k, sube) { const n = { vivienda: 'las casas', comercio: 'las tiendas', taller: 'los talleres', huerta: 'la huerta' }[k]; noticia(this, sube ? `Suben los impuestos a ${n}` : `Bajan los impuestos a ${n}`, sube ? 'El Ayuntamiento lo llama «esfuerzo». Los vecinos lo llaman por teléfono.' : 'Nadie se lo cree hasta que llegue el recibo.', 'politica', 4, `imp-${k}`, 10); }

  /** Lo que se devuelve por cada peseta prestada. En «Completa», quien debe mucho o tiene mala fama paga más. */
  interes() { return this.complejidad === 2 ? 1.26 + this.prestamos.length * 0.09 + this.corrupcion * 0.002 + (this.saldo < 0 ? 0.08 : 0) : 1.28; }
  ponComplejidad(v) { this.complejidad = v; if (!v) for (const c in this.comercio.aranceles) this.comercio.aranceles[c] = 0; }

  prestamo(cantidad) {
    if (this.prestamos.length >= 3) return false;
    this.prestamos.push({ cantidad, meses: 60, cuota: (cantidad * this.interes()) / 60 }); this.dinero += cantidad;
    return true;
  }

  /** Estudia una calle recta o curva (puntos = lista de puntos): precio total, campos que hay que expropiar y pegas. */
  estudiarCalle(puntos, tipo, nivel = 0) { return this.estudiarPares(puntos.slice(1).map((p, i) => [puntos[i], p]), tipo, nivel); }

  /** Lo que costaría una lista de trozos de calle, sin construir nada. */
  estudiarPares(pares, tipo, nivel = 0, seguidos = true) {
    const r = { ok: true, motivo: '', coste: 0, largo: 0, puente: 0, campos: 0, partes: [] }, pisa = new Set();
    if (!pares.length) return { ...r, ok: false, motivo: 'Ahí ya están todas las calles' };
    if (nivel && !this.abierto('niveles')) return { ...r, ok: false, motivo: 'Todavía no sabéis hacer puentes ni túneles' };
    for (const [i, [p, q]] of pares.entries()) {
      const e = this.red.estudiar(p.x, p.y, q.x, q.y, tipo, nivel, seguidos && i ? nivel : 0, seguidos && i < pares.length - 1 ? nivel : 0);
      if (!e.ok) return { ...r, ok: false, motivo: e.motivo, partes: pares.map(([a, b]) => ({ a, b, largo: Math.hypot(b.x - a.x, b.y - a.y) })) };
      r.partes.push(e); r.coste += e.coste; r.largo += e.largo; r.puente += e.puente;
      for (const c of this.red.pisadas(e.a, e.b, tipo, e.huella)) pisa.add(c);
    }
    r.coste *= this.mod('costeCalle', 1);
    if ([...pisa].some((p) => p.z !== ZONA.HUERTA)) return { ...r, ok: false, motivo: 'Hay edificios en medio: derríbalos antes' };
    r.campos = [...pisa].filter((p) => this.red.esMio(p.x, p.y)).length;
    r.coste += r.campos * PRECIO_CAMPO[this.justo ? 'justo' : 'poco'];
    if (r.coste > this.dinero) return { ...r, ok: false, motivo: 'No hay dinero' };
    return r;
  }

  calcularBarrios() { calcularBarrios(this); }
  seguridad() { return seguridad(this); }
  faltaRiada() { return falta(this); }
  estudiarTierra(casillas, obra) { return estudiarTierra(this, casillas, obra); }
  moverTierra(casillas, obra) { return moverTierra(this, casillas, obra); }

  noticia(...a) { noticia(this, ...a); }
  pegaTecnica(id) { return pegaTecnica(this, id); }
  investigar(id) { return investigar(this, id); }
  estudiarCable(x, y) { return estudiarCable(this, x, y); }
  tenderCable(x, y) { return tender(this, x, y); }
  quitarPoste(x, y, solo) { return quitarPoste(this, x, y, solo); }

  /** Lo que piensa la huerta cuando se le quitan campos. */
  expropiar(n) { if (n) this.grupos.huerta = limitar(this.grupos.huerta - n * (this.justo ? 0.25 : 1.3), 0, 100); }

  calle(ax, ay, bx, by, tipo) { return this.calles([{ x: ax, y: ay }, { x: bx, y: by }], tipo); }

  calles(puntos, tipo, nivel = 0) {
    const e = this.estudiarCalle(puntos, tipo, nivel), ultimo = puntos.length - 1;
    if (!e.ok) return e;
    let r;
    for (let i = 1; i < puntos.length; i++) { const a = r?.b ?? puntos[i - 1]; r = this.red.construir(a.x, a.y, puntos[i].x, puntos[i].y, tipo, '', nivel, i > 1 ? nivel : 0, i < ultimo ? nivel : 0); if (!r.ok) break; }
    this.dinero -= e.coste; this.expropiar(e.campos); this.limpiarLineas(); calcularBarrios(this);
    return { ...e, ok: true, b: r.b };
  }

  /** Construye de una vez los trozos de unas manzanas. */
  malla(pares, tipo) {
    const e = this.estudiarPares(pares, tipo, 0, false);
    if (!e.ok) return e;
    for (const [a, b] of pares) this.red.construir(a.x, a.y, b.x, b.y, tipo);
    this.dinero -= e.coste; this.expropiar(e.campos); this.limpiarLineas(); calcularBarrios(this);
    return e;
  }

  /** Quita los coches de una calle, o los devuelve. Los vecinos y el reparto pueden entrar despacio. */
  pegaPeatonal(t) { return !t ? 'Toca una calle' : !this.abierto('peatonal') ? 'Todavía no toca' : !t.tipo || t.tipo === 3 || t.alto ? 'Solo en calles, avenidas y calles viejas' : !t.peatonal && this.dinero < t.largo * PRECIO_PEATONAL ? 'Te falta dinero' : ''; }
  peatonal(t) {
    const mal = this.pegaPeatonal(t); if (mal) return mal;
    if (!t.peatonal) { this.dinero -= t.largo * PRECIO_PEATONAL; t.bici = 0; if (this.semana - (this.quejaPeatonal ?? -99) > 24) { this.quejaPeatonal = this.semana; this.efecto({ comercio: -2, vecinos: 2 }); } } // los tenderos protestan antes y lo agradecen después
    t.peatonal = t.peatonal ? 0 : 1; this.red.cambio++; return '';
  }

  /** Carril bici en una calle: se pinta o se borra. */
  pegaBici(t) { return !t ? 'Toca una calle' : !this.abierto('bici') ? 'Todavía no toca' : !t.tipo || t.tipo === 4 || t.alto || t.peatonal ? 'Aquí no cabe' : !t.bici && this.dinero < t.largo * PRECIO_BICI ? 'Te falta dinero' : ''; }
  carril(t) { const mal = this.pegaBici(t); if (mal) return mal; if (!t.bici) this.dinero -= t.largo * PRECIO_BICI; t.bici = t.bici ? 0 : 1; this.red.cambio++; return ''; }

  /** Añade una parada a una línea. El metro y el tranvía se pagan por metros nuevos y por estación. */
  parada(l, n) {
    const T = TRANSPORTE[l.tipo ?? 'bus'], u = this.red.nodos.get(l.paradas.at(-1)); if (l.paradas.at(-1) === n.id) return 'Ya está';
    if (l.tipo && !this.red.esMio(n.x, n.y)) return 'Ese terreno no es tuyo';
    const c = this.costeParada(l, n); if (c === null) return 'No hay calles hasta ahí'; if (u && l.tipo && Math.hypot(u.x - n.x, u.y - n.y) < T.radio * 0.5) return 'Demasiado cerca de la anterior';
    if (c > this.dinero) return `Te falta dinero: cuesta ${Math.round(c)}.000 pts`;
    this.dinero -= c; l.paradas.push(n.id); return '';
  }
  costeParada(l, n) { const T = TRANSPORTE[l.tipo ?? 'bus'], u = this.red.nodos.get(l.paradas.at(-1)); if (!u) return T.parada; const m = largoLinea(this, { ...l, paradas: [u.id, n.id] }); return m ? T.parada + (m / 1000) * T.km : null; }

  /** Pone un semáforo (1), una rotonda (2) o nada (0) en un cruce. */
  cruce(n, c) {
    if ((n.c ?? 0) === c || n.tramos.length < 3) return n.tramos.length < 3 ? 'Hace falta un cruce de tres calles o más' : 'Ya está puesto';
    if (c && this.dinero < PRECIO_CRUCE[c]) return 'No hay dinero';
    if (n.nivel || n.tramos.some((i) => this.red.tramos.get(i).puente)) return 'En un puente no cabe';
    if (c === 2) { const R = this.red.radioRotonda(n) + 2; for (const p of this.red.parcelas.values()) if ((p.n || p.obra) && p.z !== ZONA.HUERTA && Math.hypot(p.x - n.x, p.y - n.y) < R + 11) return 'No cabe: derriba antes los edificios de las esquinas'; }
    if (c) this.dinero -= PRECIO_CRUCE[c];
    n.c = c; this.red.repasar(n.tramos.map((i) => this.red.tramos.get(i)));
    return '';
  }

  /** Paso elevado (1) o subterráneo (-1) en un cruce: la calle más ancha sigue recto sin parar y las demás se cruzan como antes. */
  trazaPaso(n, nivel) {
    const { red } = this, l = n.tramos.map((i) => red.tramos.get(i)).filter((t) => !t.alto && !t.puente && red.arropa(t, 1)).map((t) => { const o = red.nodos.get(t.a === n.id ? t.b : t.a); return { t, o, x: (o.x - n.x) / t.largo, y: (o.y - n.y) / t.largo }; });
    let par = null, m = -0.985; for (const p of l) for (const q of l) { const c = p.x * q.x + p.y * q.y - TIPOS[p.t.tipo].medio / 1e4; if (p !== q && c < m) { m = c; par = [p, q]; } }
    if (n.nivel) return { motivo: 'Ese cruce ya está en alto' }; if (n.tramos.length < 3) return { motivo: 'Hace falta un cruce de tres calles o más' }; if (!par) return { motivo: 'La calle que sigue recto tiene que ser avenida o gran vía' }; if (n.c === 2) return { motivo: 'Quita antes la rotonda' };
    for (const t of red.tramos.values()) if (t.alto && red.proyectar(t, n.x, n.y).d < 3) return { motivo: 'En ese cruce ya hay un paso' };
    const D = 74, puntos = par.map((p) => { const k = p.t.largo < D + 20 ? p.t.largo : D; return { x: n.x + p.x * k, y: n.y + p.y * k, k }; });
    if (puntos.some((p) => p.k < 50)) return { motivo: 'El cruce siguiente está demasiado cerca para las rampas' };
    return { puntos, e: this.estudiarCalle(puntos, 1, nivel) };
  }
  paso(n, nivel) { const { motivo, puntos, e } = this.trazaPaso(n, nivel); return motivo || (e.ok ? (this.calles(puntos, 1, nivel), '') : e.motivo); }

  mejorar(t, tipo) {
    const c = Math.max(0.6, TIPOS[tipo].coste - TIPOS[t.tipo].coste) * t.largo * (t.puente ? 5 : t.alto ? PRECIO_NIVEL(t.nivel || 1) : 1) * this.mod('costeCalle', 1);
    const A = this.red.nodos.get(t.a), B = this.red.nodos.get(t.b), campos = this.red.pisadas(A, B, tipo, t.huella);
    if (t.tipo === tipo || !TIPOS[tipo] || c > this.dinero || campos.some((p) => p.z !== ZONA.HUERTA) || !this.red.esMio((A.x + B.x) / 2, (A.y + B.y) / 2)) return false;
    this.expropiar(campos.length);
    this.dinero -= c; this.red.mejorar(t, tipo); calcularBarrios(this);
    return true;
  }

  /** z: uso; d: densidad de 1 a 3; e: vivienda barata (0), normal (1), cara (2) o de lujo (3). Sobre algo construido solo cambia la norma. */
  zonificar(p, z, d = 1, e = 1) {
    if (!p || !this.red.esMio(p.x, p.y) || (z > 0 && z !== ZONA.HUERTA && !this.red.tramos.get(p.t).tipo) || p.z === ZONA.SERVICIO || (p.f && z && z !== ZONA.HUERTA) || (p.z === z && (!z || (p.d === d && p.e === e)))) return false;
    if (z && z !== ZONA.HUERTA && p.z === ZONA.HUERTA && p.n) { // pintar sobre un campo es expropiarlo
      const c = PRECIO_CAMPO[this.justo ? 'justo' : 'poco'] + PRECIO_ZONA[z];
      if (this.dinero < c) return false;
      this.dinero -= c - PRECIO_ZONA[z]; this.expropiar(1); Object.assign(p, { n: 0, o: 0, z: 0 });
    }
    if ((p.n || p.obra) && (p.z !== z || p.n > d || (z === ZONA.VIVIENDA && p.e !== e))) return false; // para bajar, cambiar de uso o de tipo de vivienda, antes hay que derribar
    if (z && this.dinero < PRECIO_ZONA[z]) return false;
    Object.assign(p, { z, d, e });
    if (z) this.dinero -= PRECIO_ZONA[z];
    this.cambiadas.add(p.id);
    return true;
  }

  servicio(p, sv) {
    const S = SERVICIOS[sv];
    if (this.pegaServicio(p, sv)) return false;
    this.dinero -= S.coste;
    if (p.n) { this.expropiar(1); this.dinero -= PRECIO_CAMPO[this.justo ? 'justo' : 'poco']; }
    Object.assign(p, { z: ZONA.SERVICIO, sv, n: 0, o: 0, obra: 1, p: 0.3, mj: 0, an: 0, at: 0, mo: undefined });
    this.cambiadas.add(p.id);
    return true;
  }

  pegaServicio(p, sv) {
    const S = SERVICIOS[sv];
    if (!p || p.f) return 'Elige una parcela libre junto a una calle';
    if (!this.red.esMio(p.x, p.y)) return 'Ese terreno no es tuyo';
    if ((p.n && p.z !== ZONA.HUERTA) || p.obra) return 'Ahí ya hay algo construido';
    if (!this.red.tramos.get(p.t).tipo) return S.grupo ? 'Los caminos de tierra no llevan tuberías ni cables: ponlo junto a una calle' : 'Hace falta una calle, no un camino de tierra';
    if (S.desde && this.anyo() < S.desde && !this.libre) return `Todavía no existe: a partir de ${S.desde}`;
    if (S.rio && this.red.alRio(p.x, p.y, this.hechos.includes('plansur')) > S.rio) return `Tiene que estar a menos de ${S.rio} m del río`;
    if (S.mar && this.red.alMar(p.x, p.y) > S.mar) return `Tiene que estar a menos de ${S.mar} m del mar`;
    if (S.lejos && [...this.red.parcelas.values()].some((q) => q.z === ZONA.VIVIENDA && q.n && Math.hypot(q.x - p.x, q.y - p.y) < S.lejos)) return `Hay casas a menos de ${S.lejos.toLocaleString('es', { useGrouping: 'always' })} m`;
    if (S.pide && !this.hechos.includes(S.pide)) return 'Antes hace falta un proyecto';
    if (S.unica && [...this.red.parcelas.values()].some((q) => q.sv === sv)) return 'Solo puede haber una';
    return this.dinero < S.coste ? 'No hay dinero' : '';
  }

  demolerParcela(p) {
    if (p.n && p.z === ZONA.VIVIENDA) this.grupos.vecinos = limitar(this.grupos.vecinos - 0.35 * p.n, 0, 100);
    if (p.z === ZONA.HUERTA && p.n) this.grupos.huerta = limitar(this.grupos.huerta - 0.25, 0, 100);
    this.dinero -= p.n * 6;
    if (p.z === ZONA.HUERTA && p.n) this.dinero -= PRECIO_CAMPO[this.justo ? 'justo' : 'poco'];
    Object.assign(p, { z: 0, n: 0, g: [0, 0, 0], o: 0, p: 0, obra: 0, sv: undefined, dano: 0, mj: 0, an: 0, at: 0, mo: undefined, mq: undefined });
    this.cambiadas.add(p.id);
  }

  demolerCalle(t) { this.dinero -= t.largo * 0.3; this.red.demoler(t); this.limpiarLineas(); calcularBarrios(this); }

  limpiarLineas() { for (const l of this.lineas) l.paradas = l.paradas.filter((n) => this.red.nodos.has(n)); }

  // ---- sucesos ----
  efecto(e) {
    for (const [k, v] of Object.entries(e)) {
      if (k === 'dinero') this.dinero += v;
      else if (k === 'ciencia') this.ciencia.gente = Math.max(0, this.ciencia.gente + v);
      else if (k === 'avance') this.ciencia.llevo = Math.max(0, this.ciencia.llevo * (1 + v));
      else if (k === 'lago') aLago(this, v);
      else if (k === 'lagoObra') { if (!this.albufera.obras.includes(v)) this.albufera.obras.push(v); }
      else if (k === 'lagoPaja') this.albufera.paja = v;
      else if (k === 'grande') aGrande(this, v);
      else if (k === 'plan') aPlan(this, v);
      else if (k === 'carbon') this.carbon.corte = v;
      else if (k === 'grandeBien') { const o = this.grandes.obras[v]; if (o) o.mal = Math.max(0, o.mal - 1); }
      else if (k === 'familia') aFamilia(this, v);
      else if (k === 'cabecera') { Object.assign(this.cabecera, { de: v[0], linea: v[1], venta: this.luna() }); if (v[0] !== 'tuyo') this.cabecera.dir = (this.cabecera.dir + 3) % 8; }
      else if (k === 'sociedad') this.puntos.sociedad = Math.max(0, this.puntos.sociedad + v);
      else if (k === 'influencia') this.influencia = limitar(this.influencia + v, 0, 200);
      else if (k === 'malestar') this.lucha.malestar = limitar(this.lucha.malestar + v, 0, 100);
      else if (k === 'crimen' || k === 'abusos') this.orden[k] = limitar(this.orden[k] + v, 0, 100);
      else if (k === 'orden') this.orden[v[0]] = v[1];
      else if (k === 'soberania') this.futuro.soberania = limitar(this.futuro.soberania + v, 0, 100);
      else if (k === 'estado' || k === 'ue') { this.futuro[k] = v; if (k === 'estado' && v !== 'zona') this.autonomia = null; }
      else if (k === 'moneda' || k === 'burbuja') this[k] = v;
      else if (k === 'aranceles') for (const c in this.comercio.aranceles) this.comercio.aranceles[c] = v;
      else if (k === 'quema') this.quemar(v);
      else if (k === 'magnate') responderMagnate(this, v);
      else if (k === 'juicio') { if (this.azar() < 0.5) tropezar(this, 'juicio'); else { this.nota = 'El juez archiva el caso por falta de pruebas. Nadie se lo cree.'; this.grupos.vecinos = limitar(this.grupos.vecinos - 8, 0, 100); } }
      else if (k === 'promesa') this.lucha.promesas.push({ que: v, quedan: PETICIONES[v].plazo, foto: PETICIONES[v].foto(this) });
      else if (k === 'corrupcion') this.corrupcion = limitar(this.corrupcion + v, 0, 100);
      else if (k === 'madrid') this.madrid = limitar(this.madrid + v, 0, 100);
      else if (k === 'mod') this.mods.push({ nombre: v[0], meses: v[1], m: v[2] });
      else if (k === 'riada') this.inundar(v);
      else if (k === 'suelta') soltar(this, v);
      else if (k === 'barro') { for (const p of this.red.parcelas.values()) if (p.dano && !p.fuego) { p.dano = Math.max(1, Math.round(p.dano * v)); this.cambiadas.add(p.id); } }
      else if (k === 'ley' || k === 'ley2') this.leyes[v[0]] = k === 'ley' && v[1] === 0 ? 0 : Math.max(this.leyes[v[0]], v[1]);
      else if (k === 'autonomia') this.autonomia = v;
      else if (k === 'chabolas') this.chabolas = this.chabolas.map((n) => n * v);
      else if (k === 'tension') this.tension = limitar(this.tension + v, 0, 100);
      else if (k in this.exterior) this.exterior[k] = limitar(this.exterior[k] + v, 0, 100);
      else this.grupos[k] = limitar(this.grupos[k] + v, 0, 100);
    }
  }

  /** Una noche de disturbios: unos cuantos comercios quedan cerrados unas semanas. */
  quemar(n) {
    const l = [...this.red.parcelas.values()].filter((p) => p.z === ZONA.COMERCIO && p.n && !p.dano); this.quemado = this.luna();
    for (let i = 0; i < n && l.length; i++) { const p = l.splice(Math.floor(this.azar() * l.length), 1)[0]; p.dano = 8; p.fuego = 1; this.cambiadas.add(p.id); }
  }

  inundar(fuerza) {
    if (!fuerza) return;
    const eje = this.red.mapa.eje;
    for (const p of this.red.parcelas.values()) {
      if (!p.n) continue;
      const d = Math.min(...eje.map(([x, y]) => Math.hypot(p.x - x, p.y - y)));
      if (d < 330 && this.azar() < 0.55 * fuerza) { p.dano = Math.round(6 + 10 * fuerza); p.g = p.g.map((n) => n * 0.75); p.o *= 0.75; this.cambiadas.add(p.id); }
    }
  }

  /** El agua baja y llega la cuenta. */
  finCrecida() { const r = acabar(this); if (r) this.lanzar(riada(this)); return r; }

  lanzar(s) {
    // en la partida solo se guarda qué suceso es; el texto y las opciones están en sucesos.js
    this.suceso = { id: s.id, fuerte: s.fuerte };
    this.vistos[s.id] = this.luna(); if (s.con && !s.titulo) s = this.fichaSuceso();
    if (['fallas', 'riada'].includes(s.id)) this.logro(LOGROS.find((l) => l.suceso === s.id));
    this.diario.unshift({ mes: this.mes(), titulo: s.titulo, tipo: s.tipo });
    this.diario.length = Math.min(60, this.diario.length);
  }

  fichaSuceso() {
    if (!this.suceso) return null;
    const { id, fuerte } = this.suceso;
    const s = id === 'riada' ? riada(this) : id === 'crecida' ? crecidaDelTuria(this) : id === 'fallas' ? fallas(this) : [...TODAS, ...AZAR, ...LUCHAS, ...DISTURBIOS, ...AZAR_FUTURO, ...AZAR_2, ...AZAR_LAGO, ...AZAR_GRANDES, ...AZAR_PLAN, ...AZAR_CAJA, ...AZAR_CARBON, ...TRAMAS, ...VENTA, ...CARTAS, ...ECOS, CARTA_MAGNATE].find((x) => x.id === id);
    return s.con ? { ...s, ...s.con(this) } : s; // algunos textos dependen de cómo va la partida
  }

  responder(i) {
    const s = this.fichaSuceso();
    if (!s || s.op[i].no) return;
    this.suceso = null; this.memoria[s.id] = [i, this.anyo()];
    const e = { ...s.op[i].e }; if (!e.magnate && s.op.length > 1) noticia(this, s.titulo, `El alcalde decide: ${s.op[i].t.replace(/ \(.*?\)|[«»]/g, '').replace(/\.$/, '').toLowerCase()}. ${reaccion(this, i)}`, 'politica', s.fuerte || s.tipo === 'real' ? 7 : 4);
    if (this.ordenanzas.includes('cosechas') && s.id === 'helada') e.mod = [e.mod[0], Math.ceil(e.mod[1] / 2), e.mod[2]];
    this.efecto(e);
  }

  /** Lo que recomienda el ministro del ramo. Quien sabe acierta casi siempre; quien no, elige al revés. */
  consejo(s) {
    const id = this.gabinete[s.de];
    if (!id) return null;
    const g = MINISTERIOS[s.de].gente[id], nota = (o) => Object.entries(o.e).reduce((t, [k, v]) => t + (k === 'dinero' ? (v / Math.max(400, this.dinero)) * 14 : k === 'corrupcion' ? -v * 0.6 : k === 'influencia' ? v * 0.3 : k === 'riada' ? -v * 9 : k in this.grupos || k === 'madrid' ? v : 0), 0);
    const orden = s.op.map((o, i) => [nota(o), i]).filter(([, i]) => !s.op[i].no).sort((a, b) => b[0] - a[0]), acierta = ((this.mes() * 7 + g.nombre.length * 3) % 10) / 10 < g.saber * 0.19;
    return { ...g, op: (acierta ? orden[0] : orden.at(-1))[1] };
  }

  /** Una frase de cada ministro sobre cómo va lo suyo. */
  informe(k) {
    const g = MINISTERIOS[k].gente[this.gabinete[k]];
    if (g.saber < 3) return { hacienda: 'Tú gasta, que ya entrará.', obras: 'Va todo sobre ruedas. Más o menos.', orden: 'La gente está encantada. Los que no, no lo dicen.', campo: 'El campo está donde siempre.' }[k];
    if (k === 'hacienda') return this.saldo < 0 ? 'Gastamos más de lo que entra. Sube un impuesto o frena las obras.' : this.asignacion() > 0 ? `Sin el dinero de Madrid, el mes ${this.saldo > this.asignacion() ? 'también cuadraría' : 'no cuadraría'}.` : 'Las cuentas cuadran. Es momento de invertir.';
    if (k === 'obras') return this.trafico.atasco > 0.08 ? 'Hay atascos. Abre otra calle paralela a la más cargada.' : this.demanda.vivienda > 35 ? 'Falta vivienda. Pinta más suelo o sube la densidad.' : 'Vivienda y calles van bien por ahora.';
    if (k === 'orden') return this.corrupcion > 25 ? 'Se habla de sobres. Si sale en los papeles, lo pagaremos.' : this.grupos.vecinos < 45 ? 'Los vecinos están hartos. Escuelas y un poco de libertad ayudarían.' : 'La calle está tranquila.';
    return this.paro > 9 ? `El paro está en el ${Math.round(this.paro)} %. Hacen falta talleres.` : this.paro < 2.5 ? 'Falta gente para trabajar. Hay que traer vecinos.' : 'Hay trabajo para casi todos.';
  }

  buscarSuceso() {
    const m = this.luna(), n = m % 12, ultimo = Math.max(-99, ...Object.values(this.vistos)), otro = Math.max(-99, ...Object.entries(this.vistos).filter(([k]) => k !== 'fallas').map(([, v]) => v)), // las fallas no le quitan el sitio a lo demás
       f = TODAS.filter((x) => x.mes <= this.mes() && this.vistos[x.id] === undefined && (!x.si || (this.mes() - x.mes < 24 && x.si(this)))).sort((a, b) => a.mes - b.mes)[0];
    if (f && m - ultimo >= 3) return this.lanzar(f);
    if (n === 2 && this.fiestas.includes('fallas') && m - ultimo >= 2) return this.lanzar(fallas(this));
    if (tocaRiada(this)) return this.lanzar(crecidaDelTuria(this));
    if (this.cuatro.pide && m - ultimo >= 1) { const l = AZAR_PLAN.filter((x) => x.cuando(this)).sort((a, b) => (this.vistos[a.id] ?? -99) - (this.vistos[b.id] ?? -99)), s = this.cuatro.pide === 'fin' ? l[0] : l[Math.floor(this.azar() * Math.min(2, l.length))]; if (s) return this.lanzar(s); }
    // en los primeros años pasan pocas cosas; después, dos o tres al año
    if (TODAS.some((x) => x.mes > this.mes() && x.mes <= this.mes() + 3 && this.vistos[x.id] === undefined && (!x.si || x.si(this)))) return; // si viene un hecho histórico, se le deja sitio para que caiga en su fecha
    if (m - ultimo >= 4 && cartaMagnate(this)) return;
    if (m < CALMA || this.pob < 200 || m - ultimo < 2 || m - otro < (m < 36 ? 8 : 5) || this.azar() > 0.36) return;
    const peso = (x) => (typeof x.peso === 'function' ? x.peso(this) : x.peso) * (x.libre ? mazo(this, x.id) : 1) * (x.libre && x.id in this.vistos ? 0.35 : 1), de = (l) => l.map((x) => ({ ...x, libre: true })), c = [...de(this.anyo() >= 2027 ? AZAR.filter((s) => !VIEJOS.has(s.id)) : AZAR), ...de(AZAR_FUTURO), ...de(AZAR_2), ...de(AZAR_LAGO), ...AZAR_GRANDES, ...AZAR_CAJA, ...AZAR_CARBON, ...TRAMAS, ...VENTA, ...LUCHAS, ...DISTURBIOS, ...CARTAS, ...ECOS.filter((s) => !(s.id in this.vistos))].filter((s) => (!s.libre || mazo(this, s.id)) && (!s.invierno || n < 2 || n === 11) && m - (this.vistos[s.id] ?? -999) > 28 && s.cuando(this));
    let k = this.azar() * c.reduce((s, x) => s + peso(x), 0);
    const s = c.find((x) => (k -= peso(x)) <= 0);
    if (s) this.lanzar(s);
  }

  // ---- el tiempo ----
  avanzar() {
    if (this.crecida) this.finCrecida(); // sin pantalla delante, el agua pasa de golpe
    if (this.suceso) return false;
    while (!this.avanzarPoco());
    return true;
  }

  /** Una semana en trozos: en pantalla se hace uno por fotograma, para que no dé tirones. Devuelve true al acabarla. */
  avanzarPoco() {
    const n = this.trozo ?? 0; this.trozo = n + 1;
    if (n === 0) { this.semana++; repartirNormas(this); if (this.semana % 2 === 0) { calcularTrafico(this); return false; } this.trozo = 2; }
    if (n <= 1) { calcularBarrios(this); return false; }
    contar(this); crecer(this); avanzarMejoras(this); this.trozo = 0;
    if (this.semana % SEMANAS === 0) this.cerrarMes();
    mirarRecados(this);
    return true;
  }

  cerrarMes() {
    mercado(this); calcularVida(this); cerrarCarbon(this); cuentas(this); cerrarCiencia(this); for (const v of Object.values(this.sumas.malestar)) this.lucha.malestar = limitar(this.lucha.malestar + v, 0, 100); if (this.capitulos.includes('orden')) cerrarOrden(this); cerrarFuturo(this); this.politica(); bautizar(this.red); cerrarGente(this); cerrarBarrios(this); cerrarMagnates(this); cerrarPulso(this); cerrarVuelos(this); cerrarAlbufera(this); cerrarGrandes(this); cerrarPlan(this); cerrarExpats(this); cerrarOpinion(this); cerrarPeriodico(this); if (this.capitulos.includes('sindicatos')) cerrarLucha(this); this.historiaAvanza(); this.mirarLogros();
    for (const m of this.mods) m.meses--;
    this.mods = this.mods.filter((m) => m.meses > 0);
    this.historia.push([this.luna(), this.pob, Math.round(this.dinero), Math.round(this.saldo), Math.round(this.confianza()), Math.round(this.paro * 10) / 10, Math.round(this.exporta), Math.round(this.importa), Math.round(this.pib * 10) / 10, Math.round(this.pibCap / 100) / 10, Math.round(this.vida.real * 1000), Math.round(this.vida.gini * 1000) / 1000, Math.round(this.vida.coste * 10) / 10]);
    if (this.historia.length > 400) this.historia.shift();
    if (this.novedad === 'golpe') return;
    if (this.mes() >= VOTACION && (this.ultimaVotacion === null || this.mes() - this.ultimaVotacion >= 48)) this.votar();
    else if (!this.capitulo()) this.buscarSuceso();
  }

  /** Presenta la siguiente pieza de la economía si ya viene a cuento y han pasado unos meses desde la anterior. */
  capitulo() {
    if (this.novedad || this.luna() - this.ultimoCapitulo < ESPERA_CAPITULO - (this.complejidad === 2 ? 1 : 0)) return false;
    const c = CAPITULOS.find((x) => !this.capitulos.includes(x.id) && !(this.complejidad === 0 && SOLO.has(x.id)) && x.cuando(this)); if (!c) return false;
    this.capitulos.push(c.id); if (c.id === 'rio') fijarRiada(this, 15); this.ultimoCapitulo = this.luna(); this.novedad = `cap:${c.id}`;
    return true;
  }

  /** Los puntos del mes y el paso de la historia: como mucho, tres meses de historia por cada cinco de ciudad. */
  historiaAvanza() {
    const g = this.ganancia();
    for (const k in g) this.puntos[k] = Math.min(250, this.puntos[k] + g[k]);
    const antes = this.regimen();
    this.compas = Math.min(1.5, this.compas + PASO);
    if (this.avance < this.tope()) { if (this.compas >= 1) { this.compas--; this.avance++; } if (this.empuje) this.empuje = 0; else this.quieto = 0; }
    else { this.quieto++; this.inercia += 0.2; if (this.inercia >= 1) { this.inercia--; this.empujar(); } } // aunque no gastes, el mundo no te espera: un mes de historia cada cinco
    if (this.mes() >= DECADAS[this.decada].hasta && this.decada < DECADAS.length - 1) { this.portadas.push(imprimir(this, this.decada)); marcar(this); this.decada++; this.gastado = { desarrollo: 0, politica: 0, sociedad: 0 }; this.novedad = 'decada'; }
    if (this.quieto > 60 && this.avance < DECADAS.at(-1).hasta - INICIO) { if (antes === 'tecnocracia') this.madrid = limitar(this.madrid - 1.4 - (this.quieto - 60) * 0.05, 0, 100); else this.grupos.vecinos = limitar(this.grupos.vecinos - 0.8, 0, 100); }
  }

  /** Cuenta como gastado lo justo para que la historia avance un mes. */
  empujar() {
    const D = DECADAS[this.decada], falta = (k) => D.meta[k] - this.gastado[k];
    for (let i = 0; i < 9 && this.avance >= this.tope(); i++) { const k = Object.keys(D.meta).sort((a, b) => falta(b) / D.meta[b] - falta(a) / D.meta[a])[0]; if (falta(k) <= 0) break; this.gastado[k] = Math.min(D.meta[k], this.gastado[k] + (3 * D.meta[k]) / (D.hasta - D.desde)); }
    this.empuje = 1;
  }

  /** Puntos que se ganan cada mes. */
  ganancia() {
    return {
      desarrollo: 0.35 + Math.min(3.2, Math.sqrt(Math.max(0, this.pib)) * 0.17),
      politica: (0.35 + (this.confianza() / 65) * limitar(0.3 + this.pob / 1200, 0.3, 1)) * this.mod('influencia', 1),
      sociedad: 0.06 * this.red.muralla.filter((m) => m === 1).length + 0.25 + Math.max(0, this.calidad - 32) * 0.03 * limitar(0.3 + this.pob / 1200, 0.3, 1) * this.mod('sociedad', 1),
    };
  }

  mirarLogros() { for (const l of LOGROS) if ((l.pob && this.pob >= l.pob) || (l.pib && this.pib >= l.pib) || (l.cap && this.pob >= l.minimo && this.pibCap >= l.cap)) this.logro(l); }

  logro(l) {
    if (this.logros.includes(l.id)) return;
    this.logros.push(l.id); this.dinero += l.da; (this.recientes ??= []).push(l.id);
    this.diario.unshift({ mes: this.mes(), titulo: `Logro: ${l.nombre}`, tipo: 'proyecto' });
  }

  politica() {
    const G = this.grupos, T = this.trafico, I = this.impuestos;
    const leyes = (g) => Object.entries(this.leyes).reduce((s, [k, l]) => s + (LEYES[k][g]?.[l] ?? 0), 0), etapa = this.regimen(), ar = this.comercio.aranceles;
    const metas = {
      vecinos: this.calidad + (this.capitulos.includes('orden') ? 9.5 : 8) - Math.max(0, this.vida.ahogo - 8) * 0.28 + leyes('vecinos') * (etapa === 'tecnocracia' ? 0.6 : 1.5) + this.mod('vecinosMeta', 0) + tono(this) * 0.05 - enfado(this) - Math.max(0, this.paro - 9) * 0.8 - this.corrupcion * 0.12 - Math.min(18, parado(this) * 10) - Math.max(0, this.demanda.vivienda - 60) * 0.4 - this.retraso() * 40 - Math.min(14, (this.chabolas[0] + this.chabolas[1]) / Math.max(200, this.pob) * 60),
      comercio: 56 - ar.fabrica * 0.28 - ar.campo * 0.15 + this.mod('comercioMeta', 0) + leyes('comercio') - this.retraso() * 14 + limitar(this.demanda.comercio, -60, 60) * 0.14 - T.atasco * 70 - (I.comercio - 9) * 3,
      huerta: 52 - Math.min(16, (this.cuenta.tomas ?? 0) * 2.5) + ar.campo * 0.3 + leyes('huerta') + this.mod('huertaMeta', 0) + (this.precios.hortaliza / 4 - 1) * 26 + (this.precios.naranja / 6 - 1) * 16 - (I.huerta - 6) * 4,
      empresa: 54 - ar.materia * 0.55 + ar.fabrica * 0.12 + leyes('empresa') + limitar(this.demanda.taller, -60, 60) * 0.12 - (I.taller - 9) * 3 - T.atasco * 40 - (this.paro < 3 ? 5 : 0),
    };
    for (const k in G) G[k] = limitar(G[k] + (metas[k] - G[k]) * 0.055, 0, 100);
    const metaMadrid = 46 + (etapa === 'tecnocracia' ? leyes('madrid') : 0) + this.mod('madridMeta', 0) + Math.min(12, this.pob / 1200) - (this.dinero < 0 ? 22 : 0) - (G.vecinos < 30 ? 10 : 0);
    this.madrid = limitar(this.madrid + (metaMadrid - this.madrid) * 0.035, 0, 100);
    const L = this.leyes, libertad = L.prensa + L.calle + L.sindicatos, X = this.exterior;
    const metasX = { europa: 22 + libertad * 8 + (etapa === 'democracia' ? 8 : 0), eeuu: 56 - L.sindicatos * 5 - (L.industria - 1) * 6, catalunya: 44 + L.lengua * 6 + (this.hechos.includes('feria') ? 3 : 0), euskadi: 46 + L.sindicatos * 4 };
    for (const k in X) X[k] = limitar(X[k] + (metasX[k] - X[k]) * 0.02, 0, 100);
    if (etapa === 'democracia') this.madrid = limitar(this.madrid - Math.max(0, this.tension - 40) * 0.01, 0, 100);
    this.tension = limitar(this.tension + ((this.autonomia === 'concierto' ? 38 : 20) - this.tension) * 0.02, 0, 100);
    this.corrupcion = limitar(this.corrupcion - 0.35 + this.mod('sospecha', 0) - 2 * this.mod('limpieza', 0), 0, 100);
    if (this.enCurso) {
      const p = PROYECTOS[this.enCurso.id];
      this.enCurso.lleva += 1;
      if (this.enCurso.lleva >= p.meses) this.terminar(this.enCurso.id);
    }
    // Con Franco decide Madrid; después, los votos. Las dos cosas avisan antes de llegar.
    this.malos = etapa === 'tecnocracia' && this.madrid < 15 ? this.malos + 1 : Math.max(0, this.malos - 2);
    gobiernaOtro(this);
    if (this.malos >= 10) tropezar(this, 'madrid'); else if (this.dinero < -topeDeuda(this)) tropezar(this, 'quiebra');
  }

  /** Lo que saldría si hoy hubiera elecciones. */
  encuesta() { return repartirEscanos(this.grupos, this.mod('votos', 1)); }

  votar() {
    this.ultimaVotacion = this.mes();
    const r = this.encuesta(), primera = !this.parlamento, max = Math.max(r.escanos.vecinos, r.escanos.comercio, r.escanos.huerta);
    this.parlamento = r;
    for (const k in this.impuestos) this.impuestos[k] = Math.min(12, this.impuestos[k]);
    const gana = r.escanos.tuyo >= max;
    this.diario.unshift({ mes: this.mes(), titulo: gana ? `Ganas las elecciones: ${r.escanos.tuyo} de 99 escaños` : 'Pierdes las elecciones', tipo: 'inventado' }); noticia(this, gana ? `Gana el cuñado: ${r.escanos.tuyo} de 99 escaños` : 'El cuñado pierde las elecciones', gana ? 'Celebró la victoria en un bar. La oposición también, pero en silencio.' : 'Asegura que los números están mal sumados y que él lo arregla.', 'politica', 9);
    if (!gana) tropezar(this, 'eleccion', ['vecinos', 'comercio', 'huerta'].find((k) => r.escanos[k] === max));
    else { this.novedad = primera ? 'democracia' : this.oposicion ? 'vuelta' : 'reeleccion'; this.epoca = 2; this.oposicion = null; }
  }

  terminar(id) {
    const p = PROYECTOS[id];
    this.enCurso = null; this.hechos.push(id); this.efecto(p.g);
    this.diario.unshift({ mes: this.mes(), titulo: `Terminado: ${p.nombre}`, tipo: 'proyecto' }); noticia(this, `Terminado: ${p.nombre}`, p.efecto, 'ciudad', 8);
    if (SUELO[id]) this.tender(id);
    this.novedad = id;
  }

  /** Reserva el sitio de las estaciones de una vía. */
  apear(id) { if (!ESTACIONES[id]) return; this.estaciones[id] ??= sitioEstaciones(this.red, id); for (const e of this.estaciones[id]) this.red.ponerVia(...solarEstacion(e)); }

  /** Pone la vía de un proyecto: tira lo que pisa y lo paga. */
  tender(id) {
    if (VIAS[id]) { const l = callesBajoVia(this.red, id); for (const t of l) if (this.red.tramos.has(t.id)) this.red.demoler(t); if (l.length) this.nota = `La vía pasa a lo largo de ${l.length === 1 ? 'una calle' : `${l.length} calles`}: ${l.length === 1 ? 'se corta' : 'se cortan'}. Las demás la cruzan con barreras.`; }
    const l = this.red.pisaVia(...SUELO[id]), casas = l.filter((p) => p.z !== ZONA.HUERTA && (p.n || p.obra)).length;
    this.dinero -= casas * 60 + (l.length - casas) * PRECIO_CAMPO.justo; if (casas) this.grupos.vecinos = limitar(this.grupos.vecinos - Math.min(10, casas), 0, 100);
    this.red.ponerVia(...SUELO[id]); this.apear(id); this.limpiarLineas(); calcularBarrios(this);
  }

  avisos() {
    const a = [], S = this.suministro, casas = this.cuenta.casas;
    if (this.dinero < 0) a.push(['mal', `Estás en números rojos. Si la deuda pasa de ${Math.round(topeDeuda(this) / 1000)} millones, quiebras y vendrán a intervenir.`]);
    else if (this.saldo < -30 && this.dinero < -this.saldo * 14) a.push(['mal', 'Gastas más de lo que entra. Mira Economía.']);
    if (!S.luz.da) a.push(['ojo', 'No hay luz: sin ella nadie construye. Pon una fábrica de luz junto a una calle, algo apartada de las casas.']);
    else if (S.luz.pide > S.luz.da * 0.97) a.push(['ojo', 'La luz no llega para todos. Añade otra central en Luz.']);
    if (S.agua.pide > S.agua.da * 0.97) a.push(['ojo', 'El agua no llega para todos. Añade otro pozo en Agua.']);
    if (this.malos > 2) a.push(['mal', `Madrid ha perdido la paciencia: ${10 - this.malos} meses para que manden un interventor.`]);
    else if (this.quieto > 45) a.push([this.quieto > 60 ? 'mal' : 'ojo', this.regimen() === 'tecnocracia' ? 'En Madrid preguntan qué haces. Gasta puntos para que la historia avance: mira Avance.' : 'La gente espera algo nuevo. Gasta puntos para que la historia avance.']);
    if (parado(this) > 0.15) a.push(['ojo', `Tienes ${Math.round(this.dinero / 1000)} millones parados y la gente lo sabe. Gástalos en servicios, proyectos o calles, o baja impuestos. Si no, Madrid pasará el cepillo.`]);
    if (this.demanda.vivienda > 45 && ![...this.red.parcelas.values()].some((p) => p.z === 1 && !p.n)) a.push(['ojo', casas ? 'Hay trabajo y faltan casas. Pinta más suelo de vivienda.' : 'La sedera busca obreros y no hay ni una casa. Pinta suelo de vivienda.']);
    if (this.chabolas[0] + this.chabolas[1] > 15) a.push(['ojo', `${Math.round(this.chabolas[0] + this.chabolas[1])} personas viven en chabolas. Hace falta vivienda, mejor si es barata.`]);
    if (this.trafico.atasco > 0.1) a.push(['ojo', 'Hay atascos. Abre otra calle para repartir los coches.']);
    const agua = falta(this); if (agua !== null && agua <= 8 && !this.crecida) a.push([this.rio.prot !== null && this.rio.prot > 90 ? 'bien' : 'mal', `Riada en ${Math.max(1, agua)} ${agua <= 1 ? 'mes' : 'meses'}. ${this.rio.prot === null || this.rio.viejo ? 'No sabes por dónde entrará: encarga un estudio en Río.' : `Hoy se salvaría el ${this.rio.prot} % de la ciudad.`}`]);
    if (this.paro > 13) a.push(['ojo', 'Mucha gente sin trabajo. Faltan talleres, comercios o huerta.']);
    if (this.retraso() > 0.35) a.push(['ojo', 'La Zona crece poco para el año que es, y la gente se cansa.']);
    for (const p of this.lucha.promesas) if (p.quedan <= 4) a.push(['ojo', `Prometiste «${PETICIONES[p.que].nombre.toLowerCase()}» y quedan ${p.quedan} ${p.quedan === 1 ? 'mes' : 'meses'}. Toca ${PETICIONES[p.que].pide}.`]);
    if (this.capitulos.includes('compra') && this.despensa() < 0.3) a.push(['ojo', `Casi toda la comida viene de fuera: solo el ${Math.round(this.despensa() * 100)} % es tuya. Pinta huerta o pon dinero en una comarca.`]);
    if (this.capitulos.includes('sindicatos') && this.lucha.malestar > 55) a.push(['mal', 'Hay mucho malestar en la calle. Mira cómo vive la gente en Economía.']);
    if (this.regimen() === 'transicion') { const e = this.encuesta().escanos; a.push([e.tuyo > Math.max(e.vecinos, e.comercio, e.huerta) ? 'bien' : 'mal', `Si se votara hoy sacarías ${e.tuyo} de 99 escaños. Se vota en junio de 1977.`]); }
    if (this.capitulos.includes('mejoras')) { const viejos = [...this.red.parcelas.values()].filter((p) => p.z === 3 && p.at > 1).length; if (viejos > 5) a.push(['ojo', `${viejos} fábricas se han quedado viejas y rinden menos. Toca una para modernizarla.`]); }
    if (this.abierto('politica') && !Object.keys(this.gabinete).length) a.push(['bien', 'No tienes ministros. Nombra a alguien en Política, aunque sea tu primo.']);
    if (this.abierto('fiestas') && !this.pegaFiesta('fallas')) a.push(['bien', 'Los vecinos quieren plantar una falla. Mira Fiestas, en Política.']);
    if (this.abierto('proyectos') && !this.enCurso && this.puntos.desarrollo > 35) a.push(['bien', 'Tienes puntos de desarrollo de sobra. Elige un proyecto en Política.']);
    return a;
  }

  masAndada() { let m = null; for (const t of this.red.tramos.values()) if (!m || (t.pie ?? 0) > m.pie) m = t; return m; }
  peorTramo() { let m = null; for (const t of this.red.tramos.values()) if (!m || carga(t) > carga(m)) m = t; return m; }

  // ---- guardar y cargar ----
  guardar() {
    while (this.trozo) this.avanzarPoco(); // nunca se guarda media semana
    const r1 = (v) => Math.round(v * 100) / 100, { red } = this, s = {};
    for (const k of ['semilla', 'cuna', 'vuelos', 'albufera', 'grandes', 'cuatro', 'carbon', 'recados', 'expats', 'opinion', 'cabecera', 'semana', 'avance', 'compas', 'inercia', 'empuje', 'planes', 'decada', 'puntos', 'gastado', 'logros', 'quieto', 'pib', 'pibCap', 'sueldo', 'alquiler', 'chabolas', 'sinCasa', 'apoyo', 'justo', 'ultimaVotacion', 'ultimaVerbena', 'dinero', 'saldo', 'corrupcion', 'madrid', 'epoca', 'tutorial', 'libre', 'oposicion', 'intervenida', 'rescates', 'tropiezos', 'golpe', 'gente', 'pulso', 'memoria', 'portadas', 'magnates', 'ultimoMagnate', 'carta', 'prensa', 'regalo', 'marca', 'cola', 'impuestos', 'prestamos', 'lineas', 'hechos', 'enCurso', 'ordenanzas', 'mods', 'suceso', 'vistos', 'malos', 'grupos', 'leyes', 'gabinete', 'parlamento', 'exterior', 'viajes', 'fiestas', 'autonomia', 'tension', 'nombre', 'precios', 'mundo', 'historia', 'diario', 'trafico', 'paro', 'calidad', 'exporta', 'importa', 'comercio', 'empresas', 'distritos', 'cuadros', 'orden', 'futuro', 'complejidad', 'moneda', 'burbuja', 'quemado', 'lucha', 'capitulos', 'ultimoCapitulo', 'uso', 'vida', 'ventas', 'novedad', 'entradas', 'gastos']) s[k] = this[k];
    s.acera = 1; s.lejos = 1; s.epocas = 1; s.ciencia = this.ciencia; s.estaciones = this.estaciones; s.tendido = this.tendido; s.rio = this.rio; s.tierra = this.tierra; s.terrenos = [...red.terrenos]; s.muralla = [...red.muralla];
    return JSON.stringify({ v: VERSION, s, sig: red.siguiente,
      n: [...red.nodos.values()].map((n) => [n.id, r1(n.x), r1(n.y), n.c ?? 0, ...(n.nivel ? [n.nivel] : [])]),
      t: [...red.tramos.values()].map((t) => [t.id, t.a, t.b, t.tipo, t.nombre ?? '', [...t.flujo, t.pie ?? 0].map(Math.round), ...(t.bici || t.peatonal || t.alto ? [(t.bici ? 1 : 0) + (t.peatonal ? 2 : 0)] : []), ...(t.alto ? [t.nivel] : [])]),
      p: [...red.parcelas.values()].map((p) => [p.id, p.x, p.y, Math.round(p.r * 1e5) / 1e5, p.f, p.t, p.z, p.n, r1(p.o), r1(p.p), r1(p.q), p.obra ?? 0, p.c ?? 0, p.sv ?? 0, p.dano ?? 0, p.d ?? 1, p.e ?? 1, ...p.g.map(r1), ...guardarMejoras(p)]) });
  }

  static cargar(mapa, texto) {
    const d = JSON.parse(texto);
    if (!d || d.v !== VERSION || !Array.isArray(d.n) || !Array.isArray(d.t) || !Array.isArray(d.p) || !d.s) throw new Error('No es una partida de este juego');
    const P = new Partida(mapa), { red } = P;
    const { leyes, orden, futuro, gente, pulso } = P;
    Object.assign(P, structuredClone(d.s)); P.leyes = { ...leyes, ...P.leyes }; P.orden = { ...orden, ...P.orden }; P.futuro = { ...futuro, ...P.futuro }; P.gente = { ...gente, ...P.gente }; P.pulso = { ...pulso, ...P.pulso }; P.rio = { ...nuevoRio(), ...P.rio }; if (!d.s.lejos && P.tierra) P.tierra = Object.fromEntries(Object.entries(P.tierra).map(([k, v]) => { const R = relieve(P), i = k % 280, j = Math.floor(k / 280); return [R.casilla(-6500 + (i + 0.5) * 40, -5200 + (j + 0.5) * 40), v]; })); // el mapa creció: cada montón de tierra, a su casilla nueva
    if (d.s.cuna === undefined) P.cuna = 0; // las partidas de antes conservan sus familias
    P.cabecera ??= nuevoPeriodico(P);
    if (d.s.compas === undefined) for (const k in P.gastado) P.gastado[k] *= LARGA; // partidas de cuando la historia corría más
    if (P.suceso?.id === 'pandemia') P.suceso = null; P.mods = P.mods.filter((m) => m.nombre !== 'Pandemia'); // ese capítulo ya no existe
    if (P.tutorial === 99) P.tutorial = 7; // «Lo quiero todo ya» parecía saltar la guía y abría el juego entero: ahora se va abriendo
    red.terrenos = new Set(d.s.terrenos); delete P.terrenos; red.muralla = [...d.s.muralla]; delete P.muralla;
    for (const [id, x, y, c, nivel] of d.n) red.nodos.set(id, { id, x, y, c, tramos: [], ...(nivel ? { nivel } : {}) });
    for (const h of P.hechos) if (SUELO[h]) red.marcarVia(...SUELO[h]);
    marcarTierra(P);
    for (const [id, a, b, tipo, nombre, flujo, bici, nivel] of d.t) {
      const A = red.nodos.get(a), B = red.nodos.get(b);
      red.tramos.set(id, { id, a, b, tipo, nombre, flujo: flujo.slice(0, 3), pie: flujo[3] ?? 0, bici: bici & 1, peatonal: bici & 2 ? 1 : 0, largo: Math.hypot(A.x - B.x, A.y - B.y) });
      A.tramos.push(id); B.tramos.push(id); red.asentar(red.tramos.get(id), nivel);
    }
    for (const [id, x, y, r, f, t, z, n, o, p, q, obra, c, sv, dano, den, e, ...g] of d.p) { const q2 = { id, x, y, r, f, t, z, n, o, p, q, obra, c, sv: sv || undefined, dano, d: den, e, g: g.slice(0, 3), s: (id * 7919) % 1000, v: 0.3 }; cargarMejoras(q2, g.slice(3), d.s.epocas ? 0 : P.anyo()); red.parcelas.set(id, q2); }
    red.siguiente = d.sig; P.estaciones = d.s.estaciones ?? {}; if (!d.s.lejos) P.abrirCaminos(true);
    for (const h of P.hechos) if (SUELO[h] && h !== 'aeropuerto') for (const p of red.pisaVia(...SUELO[h])) red.parcelas.delete(p.id); // en las curvas quedaban edificios sobre la vía
    if (!d.s.acera) { const l = [...red.tramos.values()].filter((t) => t.tipo === 1 && red.ceder(t)); red.repasar(l, false); } // al asfaltar un camino las casas se quedaban sin acera
    red.repasar([], false); for (const h of P.hechos) if (ESTACIONES[h]) P.apear(h);
    red.repasar([], false);
    P.asentar();
    if (!d.s.ciencia) { ponerAlDia(P, [['solar', 'p220', 2006], ['molino', 'p220', 1996], ['depuradora', 'v10000', 1985], ['desaladora', 'v20000', 1998]]); if (P.sedes.politecnica) P.ciencia.gente = 12; calcularBarrios(P); }
    P.saldo = d.s.saldo; P.precios = d.s.precios; P.prestamos = structuredClone(d.s.prestamos); P.semilla = d.s.semilla; P.mundo = d.s.mundo;
    calcularTrafico(P); calcularBarrios(P);
    P.lineas.forEach((l, i) => { const g = d.s.lineas?.[i]?.gente; if (g !== undefined) l.gente = g; }); // calcular el tráfico promedia los viajeros con los de antes
    for (const k of ['sueldo', 'alquiler', 'pib', 'pibCap']) P[k] = structuredClone(d.s[k]);
    Object.assign(P, { trafico: d.s.trafico, exporta: d.s.exporta, importa: d.s.importa ?? P.importa, paro: d.s.paro, calidad: d.s.calidad });
    [...red.tramos.values()].forEach((t, i) => { if (!d.t[i]) return; t.flujo = d.t[i][5].slice(0, 3); t.pie = d.t[i][5][3] ?? t.pie; });
    for (const l of d.p) { const p = red.parcelas.get(l[0]); if (!p) continue; p.q = l[10]; if (l[6] === ZONA.HUERTA) p.c = l[12]; } // por su número: al cargar pueden aparecer o faltar parcelas
    for (const k of ['vida', 'uso', 'ventas']) if (d.s[k]) P[k] = structuredClone(d.s[k]);
    P.entradas = structuredClone(d.s.entradas) ?? P.entradas; P.gastos = structuredClone(d.s.gastos) ?? P.gastos; if (!d.s.entradas) delete P.gastos['Madrid pasa el cepillo']; // sin los ingresos de la semana esa cuenta salía disparatada
    P.cambiadas.clear(); if (P.rio.viene) soltar(P, P.rio.viene); // se guardó con el agua subiendo: empieza otra vez
    for (const k in P.grandes.obras) reservar(red, k);
    return P;
  }
}
