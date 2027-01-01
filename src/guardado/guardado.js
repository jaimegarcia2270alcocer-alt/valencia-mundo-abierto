// Guarda la partida sola cada pocos segundos y la encuentra al volver. Vale para las tres ciudades.
// Reglas: nunca se pisa una partida que no esté contenida en la nueva, nunca se borra lo que no se sabe abrir
// y, si no se puede guardar, se dice.
import { abrirCuenta, Base, Cajon, conTope } from './sitios.js';

export const CADA = 10e3, CADA_CUENTA = 45e3, RATO = 600e3; // cada cuánto se guarda aquí, en la cuenta, y cada cuánto se aparta una copia de hace un rato
const CABEN = 10, CABEN_CUENTA = 4, azar = () => Math.random().toString(36).slice(2, 10).padEnd(8, '0');
/** ¿Esta copia contiene todo lo jugado en la otra? Cada aparato numera sus guardados, así que no hace falta fiarse de los relojes. */
export const incluye = (a, b) => Object.entries(b?.v ?? {}).every(([k, n]) => (a?.v?.[k] ?? 0) >= n);
const junta = (...l) => l.reduce((v, x) => { for (const k in x ?? {}) v[k] = Math.max(v[k] ?? 0, x[k]); return v; }, {});
const nuevas = (a, b) => b.t - a.t;
/** Errores de la cuenta que no se arreglan insistiendo: no ha entrado, no tiene permiso o está llena. */
const SIN_CUENTA = ['invalid_argument', 'revoked', 'not_granted', 'capability_disabled', 'capability_removed', 'quota_exceeded'];

export class Guardado {
  /** `saca` da la partida de ahora ({texto, r}) o null si no hay nada que guardar; `resume` lee fecha y vecinos de un texto; `al` recibe lo que pasa. */
  constructor({ ciudad, clave, saca, resume = () => ({}), al = () => {}, cajon = new Cajon(clave), base = new Base(), cuenta = () => abrirCuenta(ciudad), ahora = () => Date.now() }) {
    Object.assign(this, { ciudad, saca, resume, al, cajon, base, pideCuenta: cuenta, ahora, ses: azar(), ap: '', fichas: [], nube: [], leida: false, cuenta: null });
    Object.assign(this, { yo: null, texto: '', puesta: null, cargada: false, sucio: false, mirado: 0, enCajon: 0, hecho: { aparato: 0, cuenta: 0 }, mal: false, otra: false, choque: null, mia: 0, rotas: 0, sigue: 0, fallos: 0 });
  }
  k(id, tipo) { return `${this.ciudad}/${id}${tipo && tipo !== 'auto' ? `~${tipo}` : ''}`; }
  auto(id) { return this.fichas.find((f) => f.tipo === 'auto' && f.id === id); }
  apunta(f) { this.fichas = [f, ...this.fichas.filter((x) => x.k !== f.k)]; }

  // ---- al abrir ----
  /** Qué hay guardado. `entregada` es la partida que se pasa a sí misma la página cuando se recarga por una versión nueva. */
  async abre(entregada) {
    let a; try { this.fichas = await this.base.fichas(this.ciudad); a = (await this.base.ficha('aparato'))?.id; } catch { this.sinBase = true; }
    this.ap = a ?? this.cajon.saca('esto-aparato') ?? azar(); if (!a) { this.cajon.mete('esto-aparato', this.ap); if (!this.sinBase) this.base.pon([[{ k: 'aparato', id: this.ap }]]).catch(() => {}); }
    const c = this.cajon.lee(); if (c && (c.ficha || !entregada)) await this.recoge(c);
    if (entregada) await this.recoge(typeof entregada === 'string' ? { texto: entregada } : entregada);
  }
  /** Una partida que llega suelta: del cajón, de la página anterior o de cuando solo había un hueco. Entra si trae algo que no está. */
  async recoge({ ficha, texto }) {
    if (!ficha) { let r = {}, tipo = 'auto'; try { r = this.resume(texto); } catch { tipo = 'rota'; this.viejas = 1; } ficha = { ciudad: this.ciudad, id: azar(), tipo, t: this.ahora(), v: { [this.ap]: 1 }, ap: this.ap, ses: this.ses, r, largo: texto.length }; }
    const f = { ...ficha, k: this.k(ficha.id, ficha.tipo) }, L = this.fichas.find((x) => x.k === f.k); if (L && incluye(L, f)) return;
    this.cajon.pon(f, texto); if (!this.sinBase) try { if (L && !incluye(f, L)) await this.aparta(L); await this.base.pon([[f, texto]]); } catch { this.sinBase = true; }
    this.apunta(f);
  }
  /** Lo que había se queda como copia antes de que otra versión ocupe su sitio. */
  async aparta(L) { const x = await this.lee(L), f = { ...x.ficha, tipo: 'antes', k: this.k(L.id, 'antes') }; await this.base.pon([[f, x.texto]]); this.apunta(f); }
  /** Las ciudades guardadas, una por partida y la más nueva primero: la copia mejor, esté aquí o en la cuenta. */
  todas() {
    const m = new Map(this.fichas.filter((f) => f.tipo === 'auto').map((f) => [f.id, f]));
    for (const h of this.nube) { const f = m.get(h.id); if (!f || (!incluye(f, h) && (incluye(h, f) || h.t > f.t))) m.set(h.id, { ...h, sitio: 'cuenta' }); }
    return [...m.values()].sort(nuevas);
  }
  /** Las copias de antes de una partida: la última guardada a mano, la de hace un rato y la que se cambió por otra. */
  copias(id) { return this.fichas.filter((f) => f.id === id && ['mano', 'rato', 'antes'].includes(f.tipo)).sort(nuevas); }
  async lee(f) {
    const c = this.cajon.lee(); if (c?.ficha?.k === f.k && c.ficha.t >= f.t) return c;
    const [ficha, texto] = await Promise.all([this.base.ficha(f.k), this.base.texto(f.k)]); if (!texto) throw new Error('Esa copia ya no está'); return { ficha, texto };
  }
  /** Una copia entera, venga de donde venga. */
  async trae(f) { if (f.sitio !== 'cuenta') return this.lee(f); if (!this.cuenta) throw new Error('No se llega a tu cuenta'); return conTope(this.cuenta.baja(f), 25000, 'Tu cuenta no contesta'); }
  /** Abre la más nueva que se deje. Si la última está estropeada prueba con las anteriores, y no borra ninguna. */
  async primera(abre) {
    this.rotas = 0;
    for (const f of this.todas()) for (const c of [f, ...this.copias(f.id)]) { try { const x = await this.trae(c); if (abre(x.texto) !== false) { this.puesta = x; this.cargada = true; return x.ficha; } } catch { /* a por la siguiente */ } this.rotas++; }
    return null;
  }

  /** En la portada: enseña esta otra, que es más nueva que la que había. */
  async muestra(f, abre) { const x = await this.trae(f); if (this.yo || abre(x.texto) === false) return false; this.puesta = x; this.cargada = true; return true; }

  // ---- entrar y salir de una partida ----
  /** «Continuar»: la que se ve en la portada. Si mientras tanto se ha seguido en otra ventana, la de allí. */
  async continua(abre) {
    if (!this.sinBase) try { this.fichas = await this.base.fichas(this.ciudad); } catch { /* vale con lo que se sabía */ }
    const p = this.puesta?.ficha, f = p && this.todas().find((x) => x.id === p.id); if (f && f.t > p.t && !incluye(p, f) && (await this.cambia(f, abre))) return true;
    if (!this.cargada && !(await this.primera(abre))) return false; await this.juega(this.puesta); return true;
  }
  /** Cambia a otra partida guardada, o a una copia de antes: guarda la de ahora, trae la otra y, si se deja abrir, se juega. */
  async cambia(f, abre) {
    const x = await this.trae(f), era = this.yo; if (era) this.guarda('salir'); this.yo = null; let va = false; try { va = abre(x.texto) !== false; } catch { /* estropeada */ }
    if (!va) { this.yo = era; return false; } await this.juega(x); return true;
  }
  /** Una partida nueva, con su propio hueco. Las demás no se tocan. */
  nueva(abre = () => {}) { const era = this.yo; if (era) this.guarda('salir'); this.yo = null; try { abre(); } catch (e) { this.yo = era; throw e; } this.empieza({ ciudad: this.ciudad, id: azar(), v: {} }, ''); }
  /** La que se acaba de abrir pasa a ser la de ahora. Si va a ocupar el sitio de otra con cosas distintas, aquella se aparta antes. */
  async juega({ ficha, texto }) {
    const { sitio, g, partes, ...f } = ficha, L = this.auto(f.id), copia = !!f.tipo && f.tipo !== 'auto', h = copia && this.nube.find((x) => x.id === f.id); void sitio; void g; void partes;
    if (L && (copia || !incluye(f, L))) try { await this.aparta(L); } catch { f.id = azar(); } // si no se puede apartar, la nueva va a otro hueco
    const misma = !copia && L?.t === f.t && L.id === f.id; this.empieza({ ...f, tipo: 'auto', k: this.k(f.id), v: junta(f.v, L?.v, h?.v) }, misma ? texto : ''); this.sucio = !misma;
  }
  empieza(f, texto) { const t = this.ahora(); Object.assign(this, { yo: f, texto, sucio: false, mirado: t, vuelta: t, atras: texto ? { f, texto } : null, otra: false, choque: null, mia: 0, desde: t, cargada: false }); this.cajon.turno(this.ses); this.al('estado'); }
  /** Vuelta al menú: se guarda y se deja de escribir. */
  deja() { const p = this.guarda('salir'); this.cargada = !!this.yo?.k && !this.otra; if (this.cargada) this.puesta = { ficha: this.yo, texto: this.texto }; this.yo = this.choque = null; return p; }

  // ---- jugando ----
  toca() { this.sucio = true; }
  /** Solo escribe la última ventana en la que se entró a jugar: una olvidada detrás no puede pisar la buena. */
  turno() { const t = this.cajon.turno(); if (!t || t === this.ses) return true; if (!this.otra) { this.otra = true; this.al('otra'); } return false; }
  /** «Seguir aquí»: esta ventana recupera el turno, con lo último que se haya jugado en la otra. */
  async recupera(abre) {
    this.cajon.turno(this.ses); this.otra = false; if (!this.yo) return; if (!this.sinBase) try { this.fichas = await this.base.fichas(this.ciudad); } catch { /* vale con lo que se sabía */ }
    const f = this.auto(this.yo.id); if (f && !incluye(this.yo, f)) { const x = await this.lee(f), era = this.yo; this.yo = null; if (abre(x.texto) === false) this.yo = era; else await this.juega(x); } this.al('estado');
  }
  /** Guarda. `por`: 'solo' (cada pocos segundos), 'mano' (lo han pedido) o 'salir' (se cierra la página: no hay tiempo de esperar a nadie). */
  guarda(por = 'solo') {
    if (!this.yo || !this.turno()) return Promise.resolve(false);
    let s; try { s = this.saca(); } catch (e) { console.error(e); this.falla(); return Promise.resolve(false); } if (!s) return Promise.resolve(false);
    const t = this.ahora(), igual = s.texto === this.texto; this.sucio = false; this.mirado = t; if (igual && por === 'solo') return Promise.resolve(true);
    const f = igual ? this.yo : { ...this.yo, tipo: 'auto', k: this.k(this.yo.id), t, ses: this.ses, ap: this.ap, v: { ...this.yo.v, [this.ap]: (this.yo.v[this.ap] ?? 0) + 1 }, r: s.r, largo: s.texto.length }, cosas = igual ? [] : [[f, s.texto]];
    if (por === 'mano') cosas.push([{ ...f, t, tipo: 'mano', k: this.k(f.id, 'mano') }, s.texto]);
    else if (t - this.vuelta >= RATO) { if (this.atras) cosas.push([{ ...this.atras.f, tipo: 'rato', k: this.k(f.id, 'rato') }, this.atras.texto]); this.atras = { f, texto: s.texto }; this.vuelta = t; }
    this.yo = f; this.texto = s.texto; for (const [x] of cosas) this.apunta(x);
    const alCajon = () => this.enCajon === f.t || (this.cajon.pon(f, s.texto) && !!(this.enCajon = f.t)); if (por !== 'solo' || this.sinBase) alCajon();
    if (!cosas.length) return Promise.resolve(true);
    return this.base.pon(cosas).then(() => { this.sinBase = false; return true; }, () => { this.sinBase = true; return alCajon(); }).then((ok) => { if (!ok) { this.falla(); return false; } this.hecho.aparato = this.ahora(); this.mal = false; this.al('estado'); this.poda(); return true; });
  }
  falla() { this.texto = ''; this.sucio = true; const ya = this.mal; this.mal = true; this.al('estado'); if (!ya) this.al('mal'); }
  /** Con muchas ciudades guardadas se va la que menos se jugó. Nunca la de ahora ni las tres últimas. */
  poda() {
    const l = this.fichas.filter((f) => f.tipo === 'auto').sort(nuevas); if (l.length <= CABEN) return; const x = l.slice(3).filter((f) => f.id !== this.yo?.id).sort((a, b) => (a.r?.s ?? 0) - (b.r?.s ?? 0))[0]; if (!x) return;
    const ks = this.fichas.filter((f) => f.id === x.id && f.tipo !== 'rota').map((f) => f.k); this.fichas = this.fichas.filter((f) => !ks.includes(f.k)); this.base.borra(ks).catch(() => {});
  }

  // ---- la cuenta ----
  async conecta() {
    try { this.cuenta = await this.pideCuenta(); } catch { this.cuenta = null; }
    if (this.cuenta) this.cuenta.escucha((l) => this.llegan(l), (e) => { this.cuenta = null; this.al('estado'); if (!SIN_CUENTA.includes(e?.code)) setTimeout(() => this.conecta(), 30e3).unref?.(); }); this.al('estado');
  }
  /** Lo que hay en la cuenta: al abrir y cada vez que se guarda desde otro aparato. */
  llegan(l) {
    this.nube = l; this.leida = true; const h = this.yo && l.find((x) => x.id === this.yo.id), n = this.todas()[0], p = this.puesta?.ficha;
    if (h && !incluye(this.yo, h)) this.choca(h); else if (!this.yo && n?.sitio === 'cuenta' && (!p || n.t > p.t || (n.id === p.id && incluye(n, p)))) this.al('mejor', n);
    this.al('lista');
  }
  /** En otro aparato se ha seguido esta misma partida. Si aquello es de antes de empezar hoy y lo de aquí es más nuevo, se guarda como copia sin molestar. Si no, se pregunta. */
  choca(h) { if (this.mia >= h.t || (h.t < this.desde && h.t < (this.yo.t ?? 0))) { this.mia = Math.max(this.mia, h.t); return; } if (this.choque?.t !== h.t) { this.choque = h; this.al('choque', h); } }
  /** «Seguir con la de aquí»: la del otro aparato se guarda como copia antes de ocupar su sitio. */
  meQuedo() { this.mia = Math.max(this.mia, this.choque?.t ?? 0); this.choque = null; return this.sube(true); }
  /** La siguiente partida que falta por copiar en la cuenta. Las que han seguido caminos distintos solo se tocan si es la que se está jugando. */
  porSubir() {
    for (const x of this.fichas.filter((q) => q.tipo === 'auto').sort(nuevas).slice(0, CABEN_CUENTA)) {
      const mia = x.id === this.yo?.id, f = mia ? this.yo : x, h = this.nube.find((y) => y.id === x.id); if (mia && !this.texto) continue; // recién cambiada y aún sin guardar aquí
      if (!h || (!incluye(h, f) && (mia || incluye(f, h)))) return f;
    }
    return null;
  }
  async sube(ya = false) {
    if (!this.cuenta || !this.leida || this.subiendo || (!ya && this.ahora() < this.sigue)) return;
    const f = this.porSubir(), h = f && this.nube.find((y) => y.id === f.id); if (!f) return; const distinta = h && !incluye(f, h); if (distinta) { this.choca(h); if (this.choque) return; }
    this.subiendo = true; let pausa = CADA_CUENTA;
    try {
      if (distinta) { const x = await this.cuenta.baja(h), c = { ...x.ficha, tipo: 'antes', k: this.k(h.id, 'antes') }; await this.base.pon([[c, x.texto]]); this.apunta(c); if (this.yo?.id !== f.id) throw new Error('Ya se juega a otra'); this.yo = { ...this.yo, v: junta(this.yo.v, x.ficha.v) }; this.texto = ''; await this.guarda(); }
      const a = this.yo?.id === f.id ? { ficha: this.yo, texto: this.texto } : await this.lee(f), { k, tipo, sitio, ...limpia } = a.ficha; void k; void tipo; void sitio;
      const n = await conTope(this.cuenta.sube(limpia, a.texto, h), 30000, 'Tu cuenta no contesta'); this.nube = [n, ...this.nube.filter((x) => x.id !== n.id)]; this.hecho.cuenta = this.ahora(); this.fallos = 0; await this.podaCuenta();
    } catch (e) { if (SIN_CUENTA.includes(e?.code)) this.cuenta = null; else pausa = Math.min(600e3, 20e3 * 2 ** this.fallos++); }
    this.subiendo = false; this.sigue = this.ahora() + pausa; this.al('estado');
  }
  async podaCuenta() { if (this.nube.length <= CABEN_CUENTA) return; const x = [...this.nube].sort(nuevas).slice(2).filter((h) => h.id !== this.yo?.id).sort((a, b) => (a.r?.s ?? 0) - (b.r?.s ?? 0))[0]; if (x) { await this.cuenta.borra(x); this.nube = this.nube.filter((h) => h !== x); } }

  // ---- cuándo ----
  pulso(libre = true) { if (this.yo) this.turno(); if (libre && this.sucio && this.ahora() - this.mirado >= CADA) this.guarda(); this.sube(); }
  /** Se engancha a la página. `libre` dice si es buen momento: a mitad de una semana de juego, no. */
  vigila(libre = () => true) {
    for (const e of ['pointerup', 'keyup', 'change']) addEventListener(e, () => this.toca(), { capture: true, passive: true });
    const sale = () => { this.guarda('salir'); this.sube(true); }; addEventListener('pagehide', sale); document.addEventListener('freeze', sale);
    document.addEventListener('visibilitychange', () => { if (document.hidden) sale(); else if (this.yo) this.turno(); });
    addEventListener('storage', (e) => { if (this.yo && e.key?.endsWith(':turno')) this.turno(); }); addEventListener('online', () => { this.sigue = 0; }); setInterval(() => this.pulso(libre()), 2500);
  }
  /** La partida entera, para dársela a la página que la sustituye cuando se publica una versión nueva. */
  entrega() { if (!this.yo) return null; this.guarda('salir'); return this.yo.k ? { ficha: this.yo, texto: this.texto } : null; }
}

/** «hace 20 segundos», «hace 3 horas»… */
export function hace(ms) { const s = Math.max(0, Math.round(ms / 1000)), v = (n, u) => `hace ${n} ${u}${n === 1 ? '' : 's'}`; return s < 5 ? 'ahora mismo' : s < 60 ? v(s, 'segundo') : s < 3600 ? v(Math.round(s / 60), 'minuto') : s < 86400 ? v(Math.round(s / 3600), 'hora') : v(Math.round(s / 86400), 'día'); }
/** Dónde está guardada, en una frase. */
export function frase(G, codigo = true) {
  const a = G.hecho.aparato, c = G.hecho.cuenta, n = G.ahora(); if (G.mal) return `Ahora mismo no se está guardando: este navegador no deja.${codigo ? ' Copia el código de la partida antes de salir.' : ''}`;
  if (G.otra) return 'Aquí no se guarda: estás jugando en otra ventana.';
  return `Se guarda sola cada 10 segundos, también en pausa y al salir. ${a ? `En este aparato, ${hace(n - a)}.` : ''} ${G.cuenta ? (c ? `En tu cuenta de Claude, ${hace(n - c)}: puedes seguirla en otro aparato.` : 'También se copia en tu cuenta de Claude, para seguirla en otro aparato.') : `Está en este navegador.${codigo ? ' Para llevártela a otro aparato, copia el código.' : ''}`}`.replace(/ {2,}/g, ' ');
}
