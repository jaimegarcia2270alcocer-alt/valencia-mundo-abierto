// El tráfico de la ría: quién entra, quién espera, quién gira y quién cede el paso. No dibuja nada y se puede probar sin pantalla.
// Cada barco lleva s (metros desde la mar por el canal), off (metros a estribor de quien sube) y g (0 con la proa ría arriba, π con la proa a la mar).
import { barcosEnRia, TIPOS } from '../../simulacion/barcos.js';
import { canal, punto } from '../../simulacion/canal.js';

const PI = Math.PI, lim = (v, a, b) => Math.max(a, Math.min(b, v)), suave = (k) => k * k * (3 - 2 * k), vuelta = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/** Segundos de una marea entera y nivel del agua en metros sobre la media: de bajamar a pleamar. */
export const MAREA = 170; export const nivel = (t) => -.32 + .62 * Math.sin((t / MAREA) * 2 * PI);
const ESPERAS = [770, 880, 990, 1100, 1210], FONDEO = 62, GRANDES = [[330, 70], [470, 62], [620, 60]], SUR = 26;

export class Trafico {
  constructor(L) { this.C = canal(L); this.t = 40; this.v = []; this.cerrojo = null; this.cola = []; this.cortes = new Map(); this.sale = new Set(); this.ritmo = 1; this.n = 0; }
  /** Metros de agua sobre la barra de Portugalete. Con el Muelle de Hierro hecho deja de ser un problema. */
  sonda(t = this.t) { return (this.hierro ? 7.5 : 2.75) + nivel(t) * 1.25; }
  calado(b) { const t = TIPOS[b.tipo]; return t.lastre + (t.T - t.lastre) * b.lleno; }
  /** Deja sin paso un tramo (una botadura). Devuelve true cuando ya no queda nadie dentro. */
  corta(id, s0, s1) { this.cortes.set(id, [s0, s1]); return !this.v.some((b) => { const m = b.vel < .06 ? 12 : 0; return b.s + b.L / 2 > s0 + m && b.s - b.L / 2 < s1 - m && !b.quieto; }); }
  abre(id) { this.cortes.delete(id); }

  /** Pone al día la lista de barcos con lo que dice la partida. */
  poner(P) {
    this.hierro = (P.lineas?.hierro?.n ?? 0) > 0; const l = this.lista = barcosEnRia(P), vivos = new Set(this.v.map((b) => b.id)); this.quiere = new Set(l.map((q) => q.id)); this.colgante = (P.lineas?.puentev?.n ?? 0) > 0;
    for (const q of l) { if (vivos.has(q.id) || this.sale.has(q.id)) continue; if (this.nace(q)) vivos.add(q.id); }
    for (const id of this.sale) if (!this.quiere.has(id)) this.sale.delete(id);
  }
  nace(q) {
    const t = TIPOS[q.tipo], C = this.C, b = { ...q, L: t.L, B: t.B, vmax: t.v, s: 0, off: 9, g: 0, vel: 0, lleno: q.sale ? 0 : q.trae ? .8 : 0, fase: 'entra', velas: !!t.vela, humea: !t.vela, espera: 0, n: this.n++, ab: 0, listo: 0 }, p = C.puestos[q.a];
    if (q.a === 'gabarras') { const i = +q.id.at(-1) || 0; Object.assign(b, { puesto: `villa${i}`, s: 3700 + i * 420, off: 4.5, g: 0, fase: 'sirga', lleno: 1, velas: false }); }
    else if (q.a === 'remolque') Object.assign(b, { s: C.s.darsena + 62, off: -(C.libre(C.s.darsena + 62)[0] - 6), g: PI, fase: 'remolca', casa0: C.s.darsena + 62 });
    else if (q.a === 'draga') { const s = 2430; Object.assign(b, { s, off: -(C.libre(s)[0] - 9), g: PI, fase: 'draga', quieto: 1 }); }
    else if (q.a === 'ganguil') Object.assign(b, { s: 600, off: 9, g: 0, fase: 'ganguil', lleno: 0 });
    else if (q.a === 'ria') { const i = +q.id.at(-1) || 0, s = [C.s.puente + 63, C.s.sestao + 215, 5120][i % 3], l = C.libre(s); Object.assign(b, { s, s0: s, fase: 'cruza', lado: 1, off: l[1] - 5, m: [-(l[0] - 5), l[1] - 5], g: -PI / 2 }); }
    else if (q.a === 'trainera') Object.assign(b, { fase: 'ronda', s: 1100, off: -78, c: 1, g: 0 });
    else if (q.a === 'pesca') Object.assign(b, { fase: 'pesca', s: 250, off: 60, rumbo: 1, ida: 1 });
    else if (q.a === 'abra' || !p) { const i = GRANDES.findIndex((_, k) => !this.v.some((o) => o.hueco === `g${k}`)); if (i < 0 || this.v.some((o) => o.fase === 'fondea' && o.s < 150 || o.fase === 'zarpa' || o.s < 40)) return false; b.hueco = `g${i}`; b.meta = GRANDES[i]; b.fase = 'fondea'; b.s = -60; b.off = SUR; }
    else { b.puesto = q.a; if (q.fijo) { if (this.v.some((o) => o.puesto === q.a && o.ab > 0)) return false; Object.assign(b, { fase: 'carga', ab: 1, s: p.s, g: PI, quieto: 1, velas: false, humea: false, permiso: 1 }); this.coloca(b); } else if (this.v.some((o) => o.s < 90 && o.off > -20)) return false; }
    if (!this.arranca) { /* en marcha entran siempre por la mar */ } this.v.push(b); this.coloca(b); return true;
  }
  puestoDe(b) { const p = this.C.puestos[b.puesto], m = b.B / 2 + 1, k = p.clase === 'carga' ? TIPOS[b.tipo].boca ?? 0 : 0; return [p.x + p.nx * m + Math.cos(p.r) * k, p.y + p.ny * m + Math.sin(p.r) * k, p.r]; // corrido lo justo para que la bodega quede bajo la canaleta
  }
  coloca(b) { const [x, y, r] = punto(this.C, b.s, b.off); if (b.s < 0) { b.x = x + Math.cos(r) * b.s; b.y = y + Math.sin(r) * b.s; } else { b.x = x; b.y = y; } b.r = r + b.g; if (b.ab > 0 && b.puesto) { const [X, Y, R] = this.puestoDe(b), k = suave(b.ab); b.x += (X - b.x) * k; b.y += (Y - b.y) * k; b.r += vuelta(R - b.r) * k; } }
  /** Medio largo y medio ancho de un barco medidos a lo largo y a lo ancho del canal. */
  bulto(b) { const c = Math.abs(Math.cos(b.g)), s = Math.abs(Math.sin(b.g)), B = b.B + (b.lleva ? b.lleva.B + 1.2 : 0); return [(b.L * c + B * s) / 2, (b.L * s + B * c) / 2]; }
  /** Cuánto se corre el centro del bulto cuando lleva el remolcador abarloado. */
  corre(b) { return b.lleva ? ((b.lleva.B + 1.2) / 2) * Math.cos(b.g) : 0; }
  desvio(b) { if (!b.ab) return b.off; const p = this.C.puestos[b.puesto], [x, y, r] = punto(this.C, b.s), [X, Y] = this.puestoDe(b), o = (X - x) * Math.sin(r) - (Y - y) * Math.cos(r); void p; return b.off + (o - b.off) * suave(b.ab); }
  /** Metros libres por delante, en el sentido en que va, si se queda en este carril. */
  hueco(b, sg, off = b.off) {
    let m = 1e3; const [l, w] = this.bulto(b), c = this.corre(b); off += c; const aqui = b.off + c; for (const o of this.v) { if (o === b || o === b.lleva || b === o.lleva || o.atado) continue; const d = (o.s - b.s) * sg; if (d < -2 || d > 260) continue; const [L, W] = this.bulto(o), oo = this.desvio(o) + this.corre(o), entra = o.fase === 'leva' || o.et === 5 && o.fase === 'ganguil', a0 = entra ? Math.min(oo, 9) : o.fase === 'baja' ? Math.min(oo, -8.6) : oo, a1 = entra ? Math.max(oo, 15) : oo; if (a1 + W + 1.4 < Math.min(off, aqui) - w || a0 - W - 1.4 > Math.max(off, aqui) + w) continue; m = Math.min(m, d - l - L); }
    for (const [id, [a, z]] of this.cortes) { if (id === b.id) continue; const d = sg > 0 ? a - b.s : b.s - z; if (d - l > -3) m = Math.min(m, d - l + 4); /* si la proa ya había entrado, que acabe de pasar */ } return m;
  }
  /** Sitio para cambiar de carril sin rozar a nadie. */
  paso(b, off, largo = 26) { const [l, w] = this.bulto(b), A = Math.min(off, b.off) - w - 1.4, Z = Math.max(off, b.off) + w + 1.4; return !this.v.some((o) => { if (o.id === b.id || o.atado || o === b.lleva) return false; const [L, W] = this.bulto(o), oo = this.desvio(o) + this.corre(o); return Math.abs(o.s - b.s) < l + L + largo && oo + W > A && oo - W < Z && !(o.off === b.off && o.fase === b.fase && Math.abs(o.s - b.s) > l + L + 8 && (o.s - b.s) * (Math.cos(b.g)) < 0); }); }
  carril(b, sube) { const [i, d] = this.C.libre(b.s), a = b.B < 4.6 && b.L < 16 ? lim((sube ? d : i) - 6.4, 3.3, 7) : lim((sube ? d : i) * .42, b.B / 2 + 1.2, SUR > 20 && b.s < 1500 ? 15 : 8.6); return sube ? a : -a; }
  /** Avanza hacia una s por un carril. Devuelve true al llegar. */
  ir(b, meta, off, dt, { v = b.vmax, atras = false } = {}) {
    const d = meta - b.s, sg = Math.sign(d) || 1, h = this.hueco(b, sg, off), tope = Math.min(v, Math.sqrt(2 * .32 * Math.max(0, Math.abs(d))) + .25, h < 300 ? Math.sqrt(2 * .3 * Math.max(0, h - 7)) : 99); b.vel = b.vel < tope ? Math.min(tope, b.vel + .5 * dt) : Math.max(tope, b.vel - 1.6 * dt); if (h < 5) b.vel = 0; b.s += sg * Math.min(b.vel * dt, Math.abs(d)); const lat = Math.max(.05, b.vel * .16) * dt, q = lim(off - b.off, -lat, lat); b.off += q; b.guin = (b.guin ?? 0) + ((dt ? lim(q / dt / 6, -.16, .16) : 0) - (b.guin ?? 0)) * Math.min(1, dt); b.atras = atras; return Math.abs(meta - b.s) < .6; }
  /** Navega ría arriba o abajo por su carril, y espera donde toca. */
  lleva(b, meta, sube, dt) { const s = sube ? b.s : b.s; void s; return this.ir(b, meta, this.carril(b, sube), dt); }
  cierra(b) { if (this.cerrojo === b) return true; if (!this.cola.includes(b)) this.cola.push(b); if (this.cerrojo && this.v.includes(this.cerrojo)) return false; const q = this.cola.filter((o) => this.v.includes(o)), sale = q.find((o) => o.fase === 'pide'); if ((sale ?? q[0]) !== b) return false; const r = q && this.v.find((o) => o.fase === 'remolca'); if (r && (r.va || r.atado || Math.abs(r.s - r.casa0) > 2 || r.off > -8)) return false; this.cerrojo = b; this.cola = q.filter((o) => o !== b); return true; }
  suelta(b) { if (this.cerrojo === b) this.cerrojo = null; }
  gira(b, a, dt, w = .11) { const d = a - b.g, k = Math.sign(d) * Math.min(Math.abs(d), w * dt * Math.min(1, .25 + 3 * Math.min(Math.abs(d), Math.abs(b.g0 !== undefined ? b.g - b.g0 : 1)))); b.g += k; b.vel = Math.max(0, b.vel - dt); return Math.abs(a - b.g) < .004; }

  mover(dt, ritmo = 1) { dt = Math.min(dt, .5) * ritmo; let n = Math.ceil(dt / .25); while (n--) this.paso1(dt / Math.ceil(dt / .25)); }
  paso1(dt) {
    this.t += dt; const C = this.C; for (const b of this.v) if (!b.atado) { this[b.fase](b, dt, C); b.t = (b.t ?? 0) + dt; } for (const b of this.v) if (!b.atado) this.coloca(b);
    for (const b of this.v) if (b.lleva) { const o = b.lleva, w = (b.B + o.B) / 2 + 1.2, m = b.lado ?? 1; o.x = b.x + Math.cos(b.r - m * PI / 2) * w; o.y = b.y + Math.sin(b.r - m * PI / 2) * w; o.r = b.r; o.s = b.s; o.off = this.desvio(b) + (Math.cos(b.g) > 0 ? m : -m) * w * Math.abs(Math.cos(b.g)); o.g = b.g; o.ab = 0; }
    this.v = this.v.filter((b) => !b.fin);
  }
  cambia(b, f) { b.fase = f; b.t = 0; b.g0 = b.g; }
  libreAtraque(b) { return !this.v.some((o) => o !== b && o.puesto === b.puesto && !['entra', 'fondea', 'fondeado', 'baja'].includes(o.fase)); }

  // ---- lo que hace cada barco en cada momento ----
  /** Llega de la mar y se va a la cola del Abra o, si tiene sitio y agua, sigue. */
  entra(b, dt) { b.velas = !!TIPOS[b.tipo].vela; const i = b.hueco !== undefined ? b.hueco : (b.hueco = ESPERAS.findIndex((_, k) => !this.v.some((o) => o !== b && o.hueco === k))); if (i < 0) { b.hueco = undefined; this.ir(b, 700, this.carril(b, 1), dt, { v: 2 }); return; } if (this.puede(b) && b.s > 560) { b.hueco = undefined; this.cambia(b, 'sube'); return; } const s = ESPERAS[i]; if (b.s < s - 55) { this.lleva(b, s - 54.5, 1, dt); return; } if (!b.cruza && !this.paso(b, FONDEO, 4)) { b.vel = Math.max(0, b.vel - dt); return; } b.cruza = 1; b.off += lim(FONDEO - b.off, -1.6 * dt, 1.6 * dt); b.s += lim(s - b.s, -1.15 * dt, 1.15 * dt); b.vel = 2; b.guin += (lim((FONDEO - b.off) / 30, 0, .8) - b.guin) * Math.min(1, dt * .4); if (Math.abs(b.off - FONDEO) < .3 && Math.abs(b.s - s) < .3) { b.cruza = 0; this.cambia(b, 'fondeado'); } }
  puede(b) { const viaje = Math.max(0, this.C.s.barra - b.s) / b.vmax, t = this.t + viaje; return this.libreAtraque(b) && !this.v.some((o) => o !== b && o.puesto === b.puesto && o.fase === 'sube') && Math.min(this.sonda(t - 6), this.sonda(t + 10)) > this.calado(b) + .25; }
  fondeado(b, dt) { b.guin = (b.guin ?? 0) * (1 - dt * .3); b.quieto = 1; b.velas = false; b.vel = 0; if (!this.quiere?.has(b.id) && b.t > 30) { if (this.paso(b, this.carril(b, 0))) { b.quieto = 0; this.cambia(b, 'vuelve'); } return; } if (b.t > 14 && this.puede(b) && this.paso(b, this.carril(b, 1), 120)) { b.quieto = 0; b.velas = !!TIPOS[b.tipo].vela; this.cambia(b, 'leva'); } }
  leva(b, dt) { const o = this.carril(b, 1); if (b.off - o > 22 && !this.paso(b, o, 60)) { b.vel = Math.max(0, b.vel - dt); return; } this.ir(b, b.s + 30, b.off, dt, { v: 2 }); if (b.vel > .5) b.off += lim(o - b.off, -1.4 * dt, 1.4 * dt); b.guin += (lim((o - b.off) / 30, -.6, 0) - b.guin) * Math.min(1, dt * .8); if (Math.abs(o - b.off) < .4) { b.hueco = undefined; this.cambia(b, 'sube'); } }
  vuelve(b, dt) { if (b.t < 40 && Math.abs(b.g) < PI - .01) { this.gira(b, PI, dt, .09); return; } b.g = PI; if (this.lleva(b, 0, 0, dt)) b.fin = 1; }
  /** Sube la ría hasta donde le toca girar. */
  sube(b, dt, C) { const p = C.puestos[b.puesto]; b.velas = !!TIPOS[b.tipo].vela && b.s < 2300; if (p.clase === 'carga') { const s = C.s.darsena - 118; if (this.lleva(b, s, 1, dt) && this.libreAtraque(b) && this.cierra(b)) { this.toma(b); this.cambia(b, 'dentro'); } return; } if (this.lleva(b, p.gira - (p.gira > 2300 ? 40 : 50), 1, dt) && this.paso(b, 40, 6)) this.cambia(b, 'aparta'); }
  toma(b) { const r = this.v.find((o) => o.fase === 'remolca' && !o.atado); if (r && b.L > 20) { b.pide = r; r.va = b; } }
  /** Los que atracan en un muelle de abajo giran apartados, fuera de los carriles. */
  aparta(b, dt, C) { const p = C.puestos[b.puesto], l = C.libre(p.gira)[1], o = Math.max(b.L / 2 + 14, l - b.L / 2 - 6); b.off += lim(o - b.off, -1.3 * dt, 1.3 * dt); b.s += lim(p.gira - b.s, -1.5 * dt, 1.5 * dt); b.guin = lim((o - b.off) / 40, 0, .5); if (Math.abs(o - b.off) < .4 && Math.abs(p.gira - b.s) < .4) { b.guin = 0; b.oGira = o; this.cambia(b, 'giro'); } }
  dentro(b, dt, C) { b.velas = false; const m = (C.libre(C.s.darsena)[1] - C.libre(C.s.darsena)[0]) / 2; if (b.pide && !b.lleva) { b.vel = Math.max(0, b.vel - dt); if (b.pide.atado) return; if (b.t > 120) { b.pide.va = null; b.pide = null; } return; } if (this.ir(b, C.s.darsena, m, dt, { v: 4 }) && Math.abs(b.off - m) < .6) this.cambia(b, 'giro'); else if (Math.abs(C.s.darsena - b.s) < .7) b.off += lim(m - b.off, -dt, dt); }
  giro(b, dt, C) { const p = C.puestos[b.puesto]; if (this.gira(b, PI, dt, b.lleva ? .12 : .085)) { b.g = PI; this.cambia(b, p.clase === 'carga' ? 'atras' : 'arrima'); } }
  /** De popa hasta su cargadero, con el remolcador abarloado. */
  atras(b, dt, C) { const p = C.puestos[b.puesto]; if (this.ir(b, p.s, -1.4, dt, { v: 3.6, atras: true }) && Math.abs(b.off + 1.4) < .8) this.cambia(b, 'atraca'); }
  arrima(b, dt, C) { const p = C.puestos[b.puesto], [i, d] = C.libre(p.s); void i; const o = Math.min(b.oGira ?? 30, d - b.B / 2 - 9, this.desvio({ ...b, ab: 1 }) - b.B - 2.5); b.off += lim(o - b.off, -.8 * dt, .8 * dt); if (this.ir(b, p.s, b.off, dt, { v: 3 }) && Math.abs(o - b.off) < .5) this.cambia(b, 'atraca'); }
  atraca(b, dt) { b.vel = 0; b.ab = Math.min(1, b.ab + dt / 11); if (b.ab >= 1) { if (b.lleva) { const r = b.lleva; r.atado = 0; r.ab = 0; r.va = null; b.lleva = null; b.pide = null; r.casa1 = 1; } this.suelta(b); b.quieto = 1; this.cambia(b, 'carga'); } }
  /** En el muelle: carga o descarga y espera la marea para salir. */
  carga(b, dt) { const fijo = b.fijo && this.quiere?.has(b.id); if (fijo) return; b.fijo = 0; const dura = b.carga === 'mineral' ? 95 : 75; b.lleno = b.carga === 'mineral' ? Math.min(1, b.lleno + dt / dura) : b.trae && b.t < dura / 2 ? Math.max(.1, b.lleno - dt / dura * 2) : b.lleno; if (b.t < dura) return; const p = this.C.puestos[b.puesto], viaje = (b.s - this.C.s.barra) / b.vmax + 24, a = Math.min(this.sonda(this.t + viaje - 8), this.sonda(this.t + viaje + 12)); if (a < this.calado(b) + .15 && b.t < 700) { b.aguarda = 1; return; } b.aguarda = 0; this.cambia(b, 'pide'); void p; }
  pide(b, dt, C) { const p = C.puestos[b.puesto]; if (p.clase === 'carga' ? !this.cierra(b) : !this.paso({ ...b, off: this.desvio(b) }, this.carril(b, 0), 125)) return; b.quieto = 0; b.off = p.clase === 'carga' ? -1.4 : Math.min(this.desvio(b) - b.B - 2, 24); this.cambia(b, 'desatraca'); void dt; }
  desatraca(b, dt) { b.humea = true; b.ab = Math.max(0, b.ab - dt / 10); if (!b.ab) { b.sale = 1; this.sale.add(b.id); this.cambia(b, 'baja'); } }
  baja(b, dt, C) { b.velas = !!TIPOS[b.tipo].vela && b.s < 2300; if (this.cerrojo === b && b.s < C.s.darsena - 60) this.suelta(b); if (this.lleva(b, -40, 0, dt) || b.s < 2) { b.fin = 1; this.sale.delete(b.id); } }

  /** Los que solo fondean en el Abra porque no caben ría arriba. */
  fondea(b, dt) { const [s, o] = b.meta, off = o; if (!this.quiere?.has(b.id) && b.g < .01 && b.s > s - 2) { this.cambia(b, 'zarpa'); return; } b.velas = false; if (this.ir(b, s, off, dt, { v: 5 })) { b.quieto = 1; b.off += lim(off - b.off, -dt, dt); } }
  zarpa(b, dt) { b.quieto = 0; if (b.g < PI - .01) { this.gira(b, PI, dt, .05); return; } b.g = PI; if (this.ir(b, -60, b.off, dt, { v: 6 }) || b.s < 2) b.fin = 1; }
  /** El remolcador: espera en su sitio, se abarloa al que entra, y vuelve. */
  remolca(b, dt, C) { const u = b.va; if (u && this.v.includes(u) && u.pide === b) { const w = (u.B + b.B) / 2 + 1.2, o = u.off + w, d = u.s + (u.L + b.L) / 2 + 5; u.lado = 1; // siempre por estribor: al girar queda del lado del agua
      if (b.off < o - 1) { if (Math.abs(b.s - d) > 1) { b.g = d < b.s ? PI : 0; this.ir(b, d, Math.min(-10, b.off + 2), dt, { v: 6 }); } else { b.vel = 0; b.off += lim(o + 1.5 - b.off, -1.6 * dt, 1.6 * dt); if (b.off > o - 1) b.off = Math.max(b.off, o); } return; }
      b.g = 0; b.s += lim(u.s - b.s, -2 * dt, 2 * dt); if (Math.abs(u.s - b.s) < .3) { b.off += lim(o - b.off, -.6 * dt, .6 * dt); if (Math.abs(o - b.off) < .1) { b.atado = 1; u.lleva = b; b.ab = 0; } } return; }
    b.va = null; if (b.casa1) { b.vel = 0; b.off -= .8 * dt; if (b.off < -4) b.casa1 = 0; return; } const s = b.casa0, casa = -(C.libre(s)[0] - 6); if (Math.abs(b.s - s) > 1) { b.g = b.s > s ? PI : 0; if (b.g || this.paso(b, casa, 4)) this.ir(b, s, b.g ? -13 : casa, dt, { v: 6 }); } else b.off += lim(casa - b.off, -.7 * dt, .7 * dt); }
  draga() {}
  /** El gánguil carga fango junto a la draga, lo suelta fuera y vuelve. */
  ganguil(b, dt, C) { const d = this.v.find((o) => o.fase === 'draga'); b.et ??= 0; if (!d) { b.et = 4; } const s = d?.s ?? 0, o = d ? d.off + (d.B + b.B) / 2 + 1.6 : 0; if (b.et === 0) { if (this.lleva(b, s + 58, 1, dt) && this.paso(b, -(b.L / 2 + 13), 4)) b.et = 1; } else if (b.et === 1) { const m = -(b.L / 2 + 13); b.off += lim(m - b.off, -1.2 * dt, 1.2 * dt); if (Math.abs(m - b.off) < .3 && this.gira(b, PI, dt, .14)) { b.g = PI; b.et = 2; } } else if (b.et === 2) { b.off += lim(o - b.off, -.6 * dt, .6 * dt); if (Math.abs(o - b.off) < .4 || b.s > s + b.L) { if (this.ir(b, s, b.off, dt, { v: 2 }) && Math.abs(o - b.off) < .5) { b.lleno = Math.min(1, b.lleno + dt / 45); b.quieto = 1; if (b.lleno >= 1 && this.sonda() > 2.4 && this.paso({ ...b, s: b.s - 24 }, this.carril(b, 0), 24)) { b.et = 3; b.quieto = 0; } } } } else if (b.et === 3) { if (b.fuera || this.lleva(b, 420, 0, dt)) { b.fuera = 1; b.off += lim(-42 - b.off, -1.4 * dt, 1.4 * dt); if (b.off < -41) b.lleno = Math.max(0, b.lleno - dt / 8); if (!b.lleno && this.paso(b, this.carril(b, 1), 150)) b.et = 5; } } else if (b.et === 5) { const a = this.carril(b, 1); if (this.gira(b, 0, dt, .14)) { b.off += lim(a - b.off, -1.4 * dt, 1.4 * dt); if (Math.abs(a - b.off) < .4) { b.et = 0; b.fuera = 0; } } } else if (this.lleva(b, 0, 0, dt)) b.fin = 1; }
  /** El bote que pasa gente de orilla a orilla y cede el paso a todo el mundo. */
  cruza(b, dt) { const m = b.m[b.lado > 0 ? 0 : 1], viene = this.v.some((o) => o !== b && !o.atado && !o.quieto && o.vel > .4 && Math.abs(o.off) < 26 && ((o.s - b.s) * (Math.cos(o.g) > 0 ? -1 : 1) > -(o.L / 2 + 6)) && Math.abs(o.s - b.s) < 40 + Math.max(o.vel, 4) * (6 + Math.abs(m - b.off) / b.vmax)); const parado = Math.abs(b.off - b.m[b.lado > 0 ? 1 : 0]) < .4; if (parado) { b.vel = 0; if (b.t < 9 || viene || this.v.some((o) => o !== b && !o.atado && Math.abs(o.s - b.s) < o.L / 2 + 8 && Math.abs(this.desvio(o)) < 24)) return; } const v = b.vmax; b.vel = Math.min(v, b.vel + dt); b.off += lim(m - b.off, -b.vel * dt, b.vel * dt); b.g = b.lado > 0 ? PI / 2 : -PI / 2; if (Math.abs(m - b.off) < .3) { b.lado = -b.lado; b.t = 0; b.g = b.lado > 0 ? PI / 2 : -PI / 2; } }
  /** La trainera entrena por fuera de la barra, lejos de los fondeados. */
  ronda(b, dt) { b.k = (b.k ?? 0) + (b.vmax * dt) / 105; const c = Math.cos(b.k), s = Math.sin(b.k); b.s = 632 + 66 * c; b.off = -62 + 20 * s; b.g = Math.atan2(20 * c, -66 * s); b.vel = b.vmax; }
  /** El pesquero sale, faena en el Abra y vuelve. */
  pesca(b, dt) { b.k = (b.k ?? 0) + (b.vmax * .5 * dt) / 110; const c = Math.cos(b.k), s = Math.sin(b.k); b.s = 180 + 90 * c; b.off = -55 + 24 * s; b.g = Math.atan2(24 * c, -90 * s); b.vel = 3; b.lleno = .5 + .5 * Math.sin(b.k * .2); }
  /** Gabarras entre Luchana y la villa: bajan cargadas con la marea y suben a la sirga. */
  sirga(b, dt, C) { const p = C.puestos[b.puesto], abajo = 3650 + (+b.puesto.at(-1)) * 24, arr = C.s.villa; b.et ??= 0; const cerca = this.v.some((o) => o !== b && o.fase === 'sirga' && (o.et === 1 || o.et === 5) && Math.abs(o.s - b.s) < 34); if (b.et === 0) { if (this.ir(b, cerca ? b.s : p.s - 16, this.carril(b, 1), dt)) b.et = 1; } else if (b.et === 1) { b.off += lim(0 - b.off, -.6 * dt, .6 * dt); if (Math.abs(b.off) < .3 && this.gira(b, PI, dt, .25)) { b.g = PI; b.et = 2; } } else if (b.et === 2) { b.s += lim(p.s - b.s, -dt, dt); if (Math.abs(p.s - b.s) < .2) b.ab = Math.min(1, b.ab + dt / 6); if (b.ab >= 1) { b.quieto = 1; b.t2 = (b.t2 ?? 0) + dt; b.lleno = Math.max(0, 1 - b.t2 / 25); if (b.t2 > 32 && this.paso({ ...b, off: this.desvio(b) }, this.carril(b, 0), 2)) { b.et = 3; b.t2 = 0; b.quieto = 0; b.off = this.carril(b, 0); } } } else if (b.et === 3) { b.ab = Math.max(0, b.ab - dt / 6); if (!b.ab && !cerca && this.ir(b, abajo, this.carril(b, 0), dt)) b.et = 5; else if (!b.ab && Math.abs(b.s - abajo) > 40 && cerca) this.ir(b, abajo, this.carril(b, 0), dt); } else { b.lleno = Math.min(1, b.lleno + dt / 25); b.off += lim(0 - b.off, -.6 * dt, .6 * dt); if (b.lleno >= 1 && Math.abs(b.off) < .3 && this.gira(b, 0, dt, .25)) { b.g = 0; b.et = 0; } } void arr; }
}
/** Las cuatro esquinas de un barco, para comprobar que no pisa nada. */
export const esquinas = (b, m = 0) => { const c = Math.cos(b.r), s = Math.sin(b.r), l = b.L / 2 - m, w = b.B / 2 - m; return [[l, w], [l, -w], [-l, -w], [-l, w]].map(([u, v]) => [b.x + u * c - v * s, b.y + u * s + v * c]); };
