// Una partida: el estado completo y el paso del tiempo. No sabe nada de dibujar.
import { Red, TIPOS, ZONA } from './red.js';
import { calcularTrafico, carga } from './trafico.js';
import { BIENES, caben, calcularBarrios, contar, crecer, cuentas, elegirCultivo, EMPLEO, mercado, SERVICIOS } from './economia.js';
import { AUTONOMIA, enMadrid, EXTERIOR, FIESTAS, GRUPOS, LEYES, MAYORIA, MINISTERIOS, MISION, ORDENANZAS, PROYECTOS, repartirEscanos } from './politica.js';
import { AZAR, FECHAS, fallas, riada } from './sucesos.js';

export const VERSION = 3, SEMANAS = 4, INICIO = 1964 * 12, MUERTE = 1975 * 12 + 11, VOTACION = 1977 * 12 + 5;
const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
export const PRECIO_ZONA = { 1: 3, 2: 4, 3: 5, 4: 1 };
/** Cuándo aparece cada parte del juego, en meses desde el inicio: una cosa nueva cada vez. */
export const APERTURA = { servicio: 3, historia: 5, politica: 7, proyectos: 11, trafico: 15, fiestas: 18, bus: 21, mundo: 25 };
const CALMA = 12, RESPIRO = 5; // meses sin sucesos al azar al empezar, y entre un suceso y otro
export const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

export class Partida {
  constructor(mapa, semilla = 57) {
    this.red = new Red(mapa);
    Object.assign(this, {
      semilla, semana: 0, dinero: 3000, saldo: 0, influencia: 30, corrupcion: 0, madrid: 62, nombre: 'Amadeo Cuñat', epoca: 1, tutorial: 0, fin: null,
      impuestos: { vivienda: 9, comercio: 9, taller: 9, huerta: 6 }, prestamos: [], lineas: [], hechos: [], enCurso: null, ordenanzas: [], leyes: { prensa: 0, calle: 0, sindicatos: 0, industria: 1, lengua: 0 }, gabinete: {}, parlamento: null, exterior: { europa: 32, eeuu: 55, catalunya: 50, euskadi: 48 }, viajes: {}, fiestas: [], autonomia: null, tension: 20, mods: [], suceso: null, vistos: {}, malos: 0,
      grupos: { vecinos: 55, comercio: 52, huerta: 50, empresa: 52 }, precios: {}, mundo: {}, historia: [], diario: [],
      trafico: { coches: 0, media: 90, peor: 0, atasco: 0, bus: 0, andando: 0 }, pob: 0, paro: 5, calidad: 50, exporta: 0, importa: 0, rutasVista: [], comercioExterior: {}, valorHuerta: 0, valorTaller: 0,
    });
    for (const [b, B] of Object.entries(BIENES)) { this.precios[b] = B.base; this.mundo[b] = 1; }
    this.cambiadas = new Set();
  }

  static nueva(mapa, semilla) {
    const P = new Partida(mapa, semilla);
    for (const [nombre, tipo, puntos] of mapa.calles) for (let i = 1; i < puntos.length; i++) {
      const [a, b] = [puntos[i - 1], puntos[i]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 800), en = (j) => [a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n];
      for (let j = 0; j < n; j++) P.red.construir(...en(j), ...en(j + 1), tipo, nombre);
    }
    P.poblar();
    P.asentar();
    for (let i = 0; i < 6; i++) calcularTrafico(P);
    P.asentar();
    return P;
  }

  asentar() { calcularBarrios(this); contar(this); mercado(this); const d = this.dinero; cuentas(this); this.dinero = d; }

  azar() { // mulberry32: la misma semilla da siempre la misma partida
    let t = (this.semilla = (this.semilla + 0x6d2b79f5) | 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /** Patraix en 1964: un pueblo con talleres y huerta. Se queda pequeño enseguida. */
  poblar() {
    const [mx, my, radio] = this.red.mapa.casco;
    for (const p of this.red.parcelas.values()) {
      const d = Math.hypot(p.x - mx, p.y - my), a = this.azar();
      p.d = 1; p.e = 1;
      if (p.f || d > radio + 230) {
        if (d < 1500 && a < (p.y < my ? 0.62 : 0.3)) { p.z = ZONA.HUERTA; p.n = 1; p.o = 4; p.c = elegirCultivo(this, p); }
        continue;
      }
      if (a > (d < radio ? 0.95 : 0.55)) continue;
      const b = this.azar(), sur = p.y < my - 95;
      p.z = b < 0.15 ? ZONA.COMERCIO : sur && b < 0.6 ? ZONA.TALLER : ZONA.VIVIENDA;
      p.d = d < radio || p.z === ZONA.TALLER ? 2 : 1;
      p.n = d < radio && this.azar() < 0.5 ? 2 : 1;
      p.o = (p.z === ZONA.VIVIENDA ? caben(p) : EMPLEO[p.z][p.n]) * 0.86;
    }
  }

  // ---- consultas ----
  mes() { return INICIO + Math.floor(this.semana / SEMANAS); }
  anyo() { return Math.floor(this.mes() / 12); }
  fecha() { return `${MESES[this.mes() % 12]} de ${this.anyo()}`; }
  /** Si esa parte del juego ya está disponible. Quien quita la guía las tiene todas. */
  abierto(k) { return this.tutorial === 99 || !(k in APERTURA) || this.mes() - INICIO >= APERTURA[k] || (k === 'politica' && this.tutorial >= 4); }
  regimen() { const m = this.mes(); return m < MUERTE ? 'tecnocracia' : m < VOTACION || !this.parlamento ? 'transicion' : 'democracia'; }
  /** Dinero que manda Madrid para arrancar la Zona: baja cada mes hasta desaparecer. */
  asignacion() { return Math.max(0, 230 - (this.mes() - INICIO) * 2.6); }
  /** De 0 a 100: lo que la Zona ingresa por sí misma. Decide cuánto pesa al negociar con Madrid. */
  riqueza() { return limitar((Object.entries(this.entradas).reduce((s, [k, v]) => s + (k === 'Dinero de Madrid' ? 0 : v), 0)) / 38, 0, 100); }
  /** De 0 a 1: cuánto se queda corta la Zona frente a lo que la gente espera de quien iba a arreglarlo en cuatro días. */
  retraso() { return limitar(1 - this.pob / (1500 + (this.mes() - INICIO) * 45), 0, 1); }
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
    junta(enMadrid(this.mes()).m);
    if (this.autonomia) junta(AUTONOMIA[this.autonomia].m);
    for (const [k, x] of Object.entries(EXTERIOR)) if (x.m[clave] !== undefined) { const f = x.m[clave] * (this.exterior[k] / 50 - 1); v = base ? v * (1 + f) : v + f; }
    return v;
  }

  salidas() {
    const s = [], [x0, y0, x1, y1] = this.red.mapa.limite;
    for (const n of this.red.nodos.values()) {
      if (n.x < x0 + 130 || n.y < y0 + 130 || n.x > x1 - 130 || n.y > y1 - 130) s.push([n.id, 40]);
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
    if (p.desde && this.anyo() < p.desde) return `A partir de ${p.desde}`;
    if (p.pob && this.pob < p.pob) return `Necesitas ${p.pob.toLocaleString('es')} vecinos`;
    if (p.madrid && this.madrid < p.madrid) return `Necesitas una relación con Madrid de ${p.madrid}`;
    if (this.influencia < this.influenciaDe(id)) return 'Te falta influencia';
    if (this.dinero < p.dinero) return 'Te falta dinero';
    return '';
  }

  /** Influencia que cuesta un proyecto, con los votos que haya que pactar en el Parlamento. */
  influenciaDe(id) { return PROYECTOS[id].inf + this.pactar(PROYECTOS[id].g); }

  /** Votos a favor de una medida: los tuyos y los de los partidos a los que beneficia. */
  votosPara(g) {
    const e = this.parlamento.escanos, bueno = (k) => (g[k] ?? 0) > 0;
    return e.tuyo + (bueno('vecinos') ? e.vecinos : 0) + (bueno('comercio') || bueno('empresa') ? e.comercio : 0) + (bueno('huerta') ? e.huerta : 0);
  }

  pactar(g) { return this.regimen() === 'democracia' ? Math.max(0, MAYORIA - this.votosPara(g)) * 2 : 0; }

  // ---- órdenes del jugador ----
  empezar(id) {
    if (this.pega(id)) return false;
    this.dinero -= PROYECTOS[id].dinero; this.influencia -= this.influenciaDe(id);
    this.enCurso = { id, lleva: 0 };
    return true;
  }

  ordenanza(id) {
    if (this.ordenanzas.includes(id)) { this.ordenanzas = this.ordenanzas.filter((o) => o !== id); return true; }
    const o = ORDENANZAS[id], inf = o.inf + this.pactar(o.g);
    if (this.influencia < inf || this.ordenanzas.length >= 3) return false;
    this.influencia -= inf; this.ordenanzas.push(id); this.efecto(o.g);
    return true;
  }

  gustos(k, nivel) { const L = LEYES[k], a = this.leyes[k]; return Object.fromEntries(['vecinos', 'huerta', 'empresa'].map((g) => [g, (L[g]?.[nivel] ?? 0) - (L[g]?.[a] ?? 0)])); }
  costeLey(k, nivel) { return 10 * Math.abs(nivel - this.leyes[k]) + this.pactar(this.gustos(k, nivel)); }

  ley(k, nivel) {
    const c = this.costeLey(k, nivel);
    if (nivel === this.leyes[k] || this.influencia < c) return false;
    this.influencia -= c; this.leyes[k] = nivel;
    return true;
  }

  /** Nombra o cesa a un ministro (quien = null lo cesa). */
  nombrar(k, quien) {
    if (this.gabinete[k] === quien) return false;
    if (this.gabinete[k]) { if (this.influencia < 5) return false; this.influencia -= 5; }
    if (quien) this.gabinete[k] = quien; else delete this.gabinete[k];
    return true;
  }

  pegaFiesta(id) {
    const f = FIESTAS[id], falta = f.pide?.filter((k) => !this.fiestas.includes(k)) ?? [];
    return this.fiestas.includes(id) ? 'Desbloqueada' : falta.length ? `Antes: ${falta.map((k) => FIESTAS[k].nombre).join(' y ')}` : this.pob < f.pob ? `Hace falta llegar a ${f.pob.toLocaleString('es', { useGrouping: 'always' })} vecinos` : this.influencia < f.inf ? 'Te falta influencia' : this.dinero < f.dinero ? 'Te falta dinero' : '';
  }

  fiesta(id) {
    if (this.pegaFiesta(id)) return false;
    const f = FIESTAS[id];
    this.dinero -= f.dinero; this.influencia -= f.inf; this.fiestas.push(id); this.efecto(f.g);
    this.diario.unshift({ mes: this.mes(), titulo: `Nueva fiesta: ${f.nombre}`, tipo: 'proyecto' });
    return true;
  }

  /** Manda una delegación fuera. A Madrid, con Franco, no le hace gracia que viajes por tu cuenta. */
  viajar(k) {
    if (this.pegaViaje(k)) return false;
    this.dinero -= MISION.dinero; this.influencia -= MISION.inf; this.viajes[k] = this.mes();
    this.exterior[k] = limitar(this.exterior[k] + MISION.sube, 0, 100);
    if (this.regimen() === 'tecnocracia' && k !== 'eeuu') this.madrid = limitar(this.madrid - 3, 0, 100);
    return true;
  }

  pegaViaje(k) {
    const espera = MISION.meses - (this.mes() - (this.viajes[k] ?? -99));
    return espera > 0 ? `Otra visita en ${espera} ${espera === 1 ? 'mes' : 'meses'}` : this.influencia < MISION.inf ? 'Te falta influencia' : this.dinero < MISION.dinero ? 'Te falta dinero' : '';
  }

  impuesto(k, v) { this.impuestos[k] = Math.max(2, Math.min(this.regimen() === 'democracia' ? 12 : 18, v)); }

  prestamo(cantidad) {
    if (this.prestamos.length >= 3) return false;
    this.prestamos.push({ cantidad, meses: 60, cuota: (cantidad * 1.28) / 60 }); this.dinero += cantidad;
    return true;
  }

  calle(ax, ay, bx, by, tipo) {
    const e = this.red.estudiar(ax, ay, bx, by, tipo);
    if (!e.ok) return e;
    e.coste *= this.mod('costeCalle', 1);
    if (e.coste > this.dinero) return { ...e, ok: false, motivo: 'No hay dinero' };
    const r = this.red.construir(ax, ay, bx, by, tipo);
    if (r.ok) { this.dinero -= e.coste; this.limpiarLineas(); }
    return r;
  }

  mejorar(t, tipo) {
    const c = Math.max(0.6, TIPOS[tipo].coste - TIPOS[t.tipo].coste) * t.largo * (t.puente ? 5 : 1) * this.mod('costeCalle', 1);
    if (t.tipo === tipo || c > this.dinero) return false;
    this.dinero -= c; this.red.mejorar(t, tipo);
    return true;
  }

  /** z: uso; d: densidad de 1 a 3; e: vivienda barata (0), normal (1) o cara (2). Sobre algo construido solo cambia la norma. */
  zonificar(p, z, d = 1, e = 1) {
    if (!p || p.z === ZONA.SERVICIO || (p.f && z && z !== ZONA.HUERTA) || (p.z === z && (!z || (p.d === d && p.e === e)))) return false;
    if ((p.n || p.obra) && (p.z !== z || p.n > d || (z === ZONA.VIVIENDA && p.e !== e))) return false; // para bajar, cambiar de uso o de tipo de vivienda, antes hay que derribar
    if (z && this.dinero < PRECIO_ZONA[z]) return false;
    Object.assign(p, { z, d, e });
    if (z) this.dinero -= PRECIO_ZONA[z];
    this.cambiadas.add(p.id);
    return true;
  }

  servicio(p, sv) {
    const S = SERVICIOS[sv];
    if (!p || p.f || p.n || p.obra || p.z === ZONA.SERVICIO || this.dinero < S.coste || (S.pide && !this.hechos.includes(S.pide))) return false;
    if (S.unica && [...this.red.parcelas.values()].some((q) => q.sv === sv)) return false;
    this.dinero -= S.coste;
    Object.assign(p, { z: ZONA.SERVICIO, sv, obra: 1, p: 0.3 });
    this.cambiadas.add(p.id);
    return true;
  }

  demolerParcela(p) {
    if (p.n && p.z === ZONA.VIVIENDA) this.grupos.vecinos = limitar(this.grupos.vecinos - 0.35 * p.n, 0, 100);
    if (p.z === ZONA.HUERTA && p.n) this.grupos.huerta = limitar(this.grupos.huerta - 0.25, 0, 100);
    this.dinero -= p.n * 6;
    Object.assign(p, { z: 0, n: 0, o: 0, p: 0, obra: 0, sv: undefined, dano: 0 });
    this.cambiadas.add(p.id);
  }

  demolerCalle(t) { this.dinero -= t.largo * 0.3; this.red.demoler(t); this.limpiarLineas(); }

  limpiarLineas() { for (const l of this.lineas) l.paradas = l.paradas.filter((n) => this.red.nodos.has(n)); }

  // ---- sucesos ----
  efecto(e) {
    for (const [k, v] of Object.entries(e)) {
      if (k === 'dinero') this.dinero += v;
      else if (k === 'influencia') this.influencia = limitar(this.influencia + v, 0, 200);
      else if (k === 'corrupcion') this.corrupcion = limitar(this.corrupcion + v, 0, 100);
      else if (k === 'madrid') this.madrid = limitar(this.madrid + v, 0, 100);
      else if (k === 'mod') this.mods.push({ nombre: v[0], meses: v[1], m: v[2] });
      else if (k === 'riada') this.inundar(v);
      else if (k === 'ley' || k === 'ley2') this.leyes[v[0]] = k === 'ley' && v[1] === 0 ? 0 : Math.max(this.leyes[v[0]], v[1]);
      else if (k === 'autonomia') this.autonomia = v;
      else if (k === 'tension') this.tension = limitar(this.tension + v, 0, 100);
      else if (k in this.exterior) this.exterior[k] = limitar(this.exterior[k] + v, 0, 100);
      else this.grupos[k] = limitar(this.grupos[k] + v, 0, 100);
    }
  }

  inundar(fuerza) {
    if (!fuerza) return;
    const eje = this.red.mapa.eje;
    for (const p of this.red.parcelas.values()) {
      if (!p.n) continue;
      const d = Math.min(...eje.map(([x, y]) => Math.hypot(p.x - x, p.y - y)));
      if (d < 330 && this.azar() < 0.55 * fuerza) { p.dano = Math.round(6 + 10 * fuerza); p.o *= 0.75; this.cambiadas.add(p.id); }
    }
  }

  lanzar(s) {
    // en la partida solo se guarda qué suceso es; el texto y las opciones están en sucesos.js
    this.suceso = { id: s.id, fuerte: s.fuerte };
    this.vistos[s.id] = this.mes();
    this.diario.unshift({ mes: this.mes(), titulo: s.titulo, tipo: s.tipo });
    this.diario.length = Math.min(60, this.diario.length);
  }

  fichaSuceso() {
    if (!this.suceso) return null;
    const { id, fuerte } = this.suceso;
    const s = id === 'riada' ? riada(fuerte) : id === 'fallas' ? fallas(this.leyes.prensa > 0) : [...FECHAS, ...AZAR].find((x) => x.id === id);
    return s.con ? { ...s, ...s.con(this) } : s; // algunos textos dependen de cómo va la partida
  }

  responder(i) {
    const s = this.fichaSuceso();
    if (!s || s.op[i].no) return;
    this.suceso = null;
    const e = { ...s.op[i].e };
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
    const m = this.mes(), n = m % 12, f = FECHAS.find((x) => x.mes === m && this.vistos[x.id] === undefined);
    if (f) return this.lanzar(f);
    if (n === 2 && this.fiestas.includes('fallas')) return this.lanzar(fallas(this.leyes.prensa > 0));
    if (n === 9 && this.vistos.riada === undefined && this.anyo() >= 1966) return this.lanzar({ ...riada(!this.hechos.includes('plansur')), fuerte: !this.hechos.includes('plansur') });
    if (n === 9 && m - (this.vistos.riada ?? INICIO + 999) > 40 && this.azar() < 0.55) return this.lanzar({ ...riada(!this.hechos.includes('plansur')), fuerte: !this.hechos.includes('plansur') });
    if (m - INICIO < CALMA || m - Math.max(-999, ...Object.values(this.vistos)) < RESPIRO || this.azar() > 0.3) return;
    const peso = (x) => (typeof x.peso === 'function' ? x.peso(this) : x.peso), c = AZAR.filter((s) => (!s.invierno || n < 2 || n === 11) && m - (this.vistos[s.id] ?? -999) > 28 && s.cuando(this));
    let k = this.azar() * c.reduce((s, x) => s + peso(x), 0);
    const s = c.find((x) => (k -= peso(x)) <= 0);
    if (s) this.lanzar(s);
  }

  // ---- el tiempo ----
  avanzar() {
    if (this.fin || this.suceso) return false;
    this.semana++;
    if (this.semana % 2 === 0) calcularTrafico(this);
    calcularBarrios(this);
    contar(this);
    crecer(this);
    if (this.semana % SEMANAS === 0) this.cerrarMes();
    return true;
  }

  cerrarMes() {
    mercado(this); cuentas(this); this.politica();
    for (const m of this.mods) m.meses--;
    this.mods = this.mods.filter((m) => m.meses > 0);
    this.historia.push([this.mes(), this.pob, Math.round(this.dinero), Math.round(this.saldo), Math.round(this.confianza()), Math.round(this.paro * 10) / 10, Math.round(this.exporta), Math.round(this.importa)]);
    if (this.historia.length > 400) this.historia.shift();
    if (this.mes() >= VOTACION && (this.mes() - VOTACION) % 48 === 0) this.votar();
    else this.buscarSuceso();
  }

  politica() {
    const G = this.grupos, T = this.trafico, I = this.impuestos;
    const leyes = (g) => Object.entries(this.leyes).reduce((s, [k, l]) => s + (LEYES[k][g]?.[l] ?? 0), 0), etapa = this.regimen();
    const metas = {
      vecinos: this.calidad + 6 + leyes('vecinos') * (etapa === 'tecnocracia' ? 0.6 : 1.5) + this.mod('vecinosMeta', 0) - Math.max(0, this.paro - 9) * 0.8 - this.corrupcion * 0.12 - Math.max(0, this.demanda.vivienda - 60) * 0.4 - this.retraso() * 55,
      comercio: 56 + this.mod('comercioMeta', 0) - this.retraso() * 14 + limitar(this.demanda.comercio, -60, 60) * 0.14 - T.atasco * 70 - (I.comercio - 9) * 3,
      huerta: 52 + leyes('huerta') + this.mod('huertaMeta', 0) + (this.precios.hortaliza / 4 - 1) * 26 + (this.precios.naranja / 6 - 1) * 16 - (I.huerta - 6) * 4,
      empresa: 54 + leyes('empresa') + limitar(this.demanda.taller, -60, 60) * 0.12 - (I.taller - 9) * 3 - T.atasco * 40 - (this.paro < 3 ? 5 : 0),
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
    const f = this.confianza();
    this.influencia = limitar(this.influencia + (1.1 + f / 42) * this.mod('influencia', 1), 0, 200);
    if (this.enCurso) {
      const p = PROYECTOS[this.enCurso.id];
      this.enCurso.lleva += 1;
      if (this.enCurso.lleva >= p.meses) this.terminar(this.enCurso.id);
    }
    // Con Franco decide Madrid; después, los votos. Las dos cosas avisan antes de llegar.
    this.malos = etapa === 'tecnocracia' && this.madrid < 20 ? this.malos + 1 : Math.max(0, this.malos - 2);
    if (this.malos >= 10) this.fin = { titulo: 'Te quitan la Zona', texto: 'Una llamada del Pardo. Muy corta. En la próxima comida familiar tu cuñado no dirá nada, y eso será lo peor.' };
    if (this.dinero < -6000) this.fin = { titulo: 'La Zona, en quiebra', texto: 'La deuda pasa de seis millones de pesetas. Resulta que no se arreglaba en cuatro días.' };
  }

  /** Lo que saldría si hoy hubiera elecciones. */
  encuesta() { return repartirEscanos(this.grupos, this.mod('votos', 1)); }

  votar() {
    const r = this.encuesta(), primera = !this.parlamento, max = Math.max(r.escanos.vecinos, r.escanos.comercio, r.escanos.huerta);
    this.parlamento = r;
    for (const k in this.impuestos) this.impuestos[k] = Math.min(12, this.impuestos[k]);
    const gana = r.escanos.tuyo >= max;
    this.diario.unshift({ mes: this.mes(), titulo: gana ? `Ganas las elecciones: ${r.escanos.tuyo} de 99 escaños` : 'Pierdes las elecciones', tipo: 'inventado' });
    if (!gana) this.fin = { titulo: 'Has perdido las elecciones', texto: `Tu partido saca ${r.escanos.tuyo} de 99 escaños. Otro partido tiene ${max} y se queda con el despacho.` };
    else { this.epoca = 2; this.novedad = primera ? 'democracia' : 'reeleccion'; }
  }

  terminar(id) {
    const p = PROYECTOS[id];
    this.enCurso = null; this.hechos.push(id); this.efecto(p.g);
    this.diario.unshift({ mes: this.mes(), titulo: `Terminado: ${p.nombre}`, tipo: 'proyecto' });
    this.novedad = id;
  }

  avisos() {
    const a = [];
    if (this.dinero < 0) a.push(['mal', 'Estás en números rojos. A −6 millones se acaba la partida.']);
    else if (this.saldo < -40 && this.dinero < -this.saldo * 14) a.push(['mal', 'Gastas más de lo que entra. Mira Economía.']);
    if (this.retraso() > 0.3) a.push(['ojo', 'La Zona crece poco y la gente se cansa. Abre calles y pinta casas.']);
    if (this.malos > 2) a.push(['mal', `Madrid ha perdido la paciencia: ${10 - this.malos} meses para que te quiten la Zona.`]);
    if (this.trafico.atasco > 0.1) a.push(['ojo', 'Hay atascos. Abre otra calle para repartir los coches.']);
    if (this.demanda.vivienda > 45 && ![...this.red.parcelas.values()].some((p) => p.z === 1 && !p.n)) a.push(['ojo', 'Falta suelo para casas. Pinta más zonas de vivienda.']);
    if (this.paro > 13) a.push(['ojo', 'Mucha gente sin trabajo. Faltan talleres, comercios o huerta.']);
    if (this.regimen() === 'transicion') { const e = this.encuesta().escanos; a.push([e.tuyo > Math.max(e.vecinos, e.comercio, e.huerta) ? 'bien' : 'mal', `Si se votara hoy sacarías ${e.tuyo} de 99 escaños. Se vota en junio de 1977.`]); }
    if (this.abierto('politica') && !Object.keys(this.gabinete).length) a.push(['bien', 'No tienes ministros. Nombra a alguien en Política, aunque sea tu primo.']);
    if (this.abierto('fiestas') && !this.pegaFiesta('fallas')) a.push(['bien', 'Los vecinos quieren plantar una falla. Mira Fiestas, en Política.']);
    if (this.abierto('proyectos') && !this.enCurso && this.influencia > 40) a.push(['bien', 'Tienes influencia de sobra. Elige un proyecto en Política.']);
    return a;
  }

  peorTramo() { let m = null; for (const t of this.red.tramos.values()) if (!m || carga(t) > carga(m)) m = t; return m; }

  // ---- guardar y cargar ----
  guardar() {
    const r1 = (v) => Math.round(v * 100) / 100, { red } = this, s = {};
    for (const k of ['semilla', 'semana', 'dinero', 'saldo', 'influencia', 'corrupcion', 'madrid', 'epoca', 'tutorial', 'fin', 'impuestos', 'prestamos', 'lineas', 'hechos', 'enCurso', 'ordenanzas', 'mods', 'suceso', 'vistos', 'malos', 'grupos', 'leyes', 'gabinete', 'parlamento', 'exterior', 'viajes', 'fiestas', 'autonomia', 'tension', 'nombre', 'precios', 'mundo', 'historia', 'diario', 'trafico', 'paro', 'calidad', 'exporta', 'importa']) s[k] = this[k];
    return JSON.stringify({ v: VERSION, s, sig: red.siguiente,
      n: [...red.nodos.values()].map((n) => [n.id, r1(n.x), r1(n.y)]),
      t: [...red.tramos.values()].map((t) => [t.id, t.a, t.b, t.tipo, t.nombre ?? '', t.flujo.map(Math.round)]),
      p: [...red.parcelas.values()].map((p) => [p.id, p.x, p.y, Math.round(p.r * 1e5) / 1e5, p.f, p.t, p.z, p.n, r1(p.o), r1(p.p), r1(p.q), p.obra ?? 0, p.c ?? 0, p.sv ?? 0, p.dano ?? 0, p.d ?? 1, p.e ?? 1]) });
  }

  static cargar(mapa, texto) {
    const d = JSON.parse(texto);
    if (!d || d.v !== VERSION || !Array.isArray(d.n) || !Array.isArray(d.t) || !Array.isArray(d.p) || !d.s) throw new Error('No es una partida de este juego');
    const P = new Partida(mapa), { red } = P;
    Object.assign(P, structuredClone(d.s));
    for (const [id, x, y] of d.n) red.nodos.set(id, { id, x, y, tramos: [] });
    for (const [id, a, b, tipo, nombre, flujo] of d.t) {
      const A = red.nodos.get(a), B = red.nodos.get(b);
      red.tramos.set(id, { id, a, b, tipo, nombre, flujo: [...flujo], largo: Math.hypot(A.x - B.x, A.y - B.y), puente: red.pisaCauce(A, B) });
      A.tramos.push(id); B.tramos.push(id);
    }
    for (const [id, x, y, r, f, t, z, n, o, p, q, obra, c, sv, dano, den, e] of d.p) red.parcelas.set(id, { id, x, y, r, f, t, z, n, o, p, q, obra, c, sv: sv || undefined, dano, d: den, e, s: (id * 7919) % 1000, v: 0.3 });
    red.siguiente = d.sig;
    red.repasar([]);
    P.asentar();
    P.saldo = d.s.saldo; P.precios = d.s.precios; P.semilla = d.s.semilla; P.mundo = d.s.mundo;
    calcularTrafico(P);
    Object.assign(P, { trafico: d.s.trafico, exporta: d.s.exporta, importa: d.s.importa ?? P.importa, paro: d.s.paro, calidad: d.s.calidad });
    [...red.tramos.values()].forEach((t, i) => { t.flujo = [...d.t[i][5]]; });
    [...red.parcelas.values()].forEach((p, i) => { p.q = d.p[i][10]; if (d.p[i][6] === ZONA.HUERTA) p.c = d.p[i][12]; });
    P.cambiadas.clear();
    return P;
  }
}
