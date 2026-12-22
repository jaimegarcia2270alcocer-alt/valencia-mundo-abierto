// Lo que hace cada herramienta al tocar el mapa.
import { pts } from './formato.js';
import { TIPOS, ZONA } from '../simulacion/red.js';
import { PRECIO_ZONA } from '../simulacion/partida.js';
import { CLASES_CASA, SERVICIOS } from '../simulacion/economia.js';
import { COLOR_ZONA } from '../vista/edificios.js';

export const USOS = [[1, 'Casas'], [2, 'Comercios'], [3, 'Industria'], [4, 'Huerta'], [0, 'Quitar']], DENSIDAD = ['Baja', 'Media', 'Alta'];
const ALTURAS = { 1: ['casas bajas', 'fincas de pisos', 'bloques altos'], 2: ['tiendas', 'tiendas con pisos', 'oficinas'], 3: ['talleres', 'naves', 'fábricas'] };
const CLASES = ['bloques iguales, rápidos y llenos', 'fincas de toda la vida', 'terrazas y jardín, sube el barrio'];

export const CATALOGO = {
  mirar: { nombre: 'Mirar', icono: 'mirar' },
  calle: { nombre: 'Calles', icono: 'calle', op: (P, h) => [...TIPOS.map((t, i) => ({ v: i, t: t.nombre, s: `${pts(t.coste * 100)} cada 100 m` })), { v: 'mejorar', t: 'Ensanchar', s: 'sube de categoría' }, { v: 'cuadricula', t: 'Cuadrícula', s: h.libre ? 'desactivada' : 'activada', si: !h.libre }] },
  zona: { nombre: 'Zonas', icono: 'casas', op: (P, h) => {
    const { z, d, e } = h.norma, filas = [USOS.map(([v, t]) => ({ v: `z${v}`, t, c: v ? COLOR_ZONA[v][1] : '#fff', s: v ? `${pts(PRECIO_ZONA[v])} la parcela` : 'solo suelo sin obras', si: v === z }))];
    if (z > 0 && z < 4) filas.push(DENSIDAD.map((t, i) => ({ v: `d${i + 1}`, t: `Densidad ${t.toLowerCase()}`, c: COLOR_ZONA[z][i], s: ALTURAS[z][i], si: d === i + 1 })));
    if (z === 1) filas.push(CLASES_CASA.map((c, i) => ({ v: `e${i}`, t: `Vivienda ${c.nombre.toLowerCase()}`, s: CLASES[i], si: e === i })));
    return filas.flatMap((f, i) => (i ? [null, ...f] : f)); // null separa las filas
  } },
  servicio: { nombre: 'Servicios', icono: 'servicio', op: (P) => Object.entries(SERVICIOS).map(([v, s]) => ({ v, t: s.nombre, s: `${pts(s.coste)} y ${pts(s.mes)} al mes`, no: s.pide && !P.hechos.includes(s.pide) })) },
  bus: { nombre: 'Autobús', icono: 'bus', op: () => [{ v: 'fin', t: 'Terminar línea', s: 'Toca antes los cruces' }] },
  derribar: { nombre: 'Derribar', icono: 'derribar' },
};

export class Herramientas {
  constructor(escena, juego) {
    this.e = escena; this.j = juego; this.activa = 'mirar'; this.opcion = 0; this.norma = { z: 1, d: 1, e: 1 }; this.libre = false; this.inicio = null; this.linea = null; this.pintando = false; this.dedos = new Map();
    const c = escena.lienzo;
    c.addEventListener('pointerdown', (v) => this.baja(v));
    c.addEventListener('pointermove', (v) => this.mueve(v));
    addEventListener('pointerup', (v) => this.sube(v));
    addEventListener('pointercancel', (v) => { this.dedos.delete(v.pointerId); this.pintando = false; });
    c.addEventListener('pointerleave', () => { this.j.etiqueta(null); if (!this.inicio) this.e.verGuia(null); });
    c.addEventListener('contextmenu', (v) => v.preventDefault());
    this.elegir('mirar');
  }

  elegir(k, op) {
    if (this.activa === 'bus' && k !== 'bus') this.cerrarLinea();
    this.activa = k; this.opcion = op ?? (k === 'zona' ? 1 : k === 'servicio' ? 'escuela' : 1); this.inicio = null; this.pintando = false;
    const suelto = k === 'mirar', c = this.e.control; // botones de three: 0 girar, 1 acercar, 2 mover
    c.mouseButtons = { LEFT: suelto ? 2 : -1, MIDDLE: 2, RIGHT: 0 };
    c.touches = { ONE: suelto ? 1 : -1, TWO: 3 };
    this.e.lienzo.classList.toggle('dibuja', !suelto);
    this.e.verGuia(null); this.j.etiqueta(null);
    this.zonas();
  }

  zonas() {
    const P = this.j.P, k = this.activa;
    this.e.edificios.verZonas(P.red, k === 'zona' ? 'todo' : ['servicio', 'calle'].includes(k) ? 'libre' : false, k === 'zona' && [0, 4].includes(this.norma.z));
  }

  cancelar() { if (this.inicio) { this.inicio = null; this.e.verGuia(null); this.j.etiqueta(null); } else this.j.elegir('mirar'); }

  /** Punto de destino de la calle: con la cuadrícula activada, manzanas enteras y giros de 45 grados. */
  destino(m) { return this.libre ? m : this.j.P.red.cuadricula(this.inicio, m.x, m.y); }

  baja(v) {
    this.dedos.set(v.pointerId, v);
    this.desde = [v.clientX, v.clientY]; this.boton = v.button; this.movido = false;
    if (this.dedos.size > 1) { this.pintando = false; this.inicio = null; this.e.verGuia(null); this.multi = true; return; }
    this.multi = false;
    if (v.button !== 0 || this.activa === 'mirar') return;
    const m = this.e.punto(v.clientX, v.clientY);
    if (!m) return;
    if (this.activa === 'calle' && this.opcion !== 'mejorar' && !this.inicio) { this.inicio = this.j.P.red.ajustar(m.x, m.y); this.recien = true; }
    if (this.activa === 'zona') { this.pintando = true; this.ultimo = m; this.pinta(m); }
  }

  mueve(v) {
    if (this.desde && Math.hypot(v.clientX - this.desde[0], v.clientY - this.desde[1]) > 7) this.movido = true;
    if (this.multi && this.dedos.size) return;
    if (this.activa === 'mirar' && v.pointerType !== 'mouse') return;
    const m = this.e.punto(v.clientX, v.clientY), { P } = this.j, red = P.red;
    if (!m) return;
    const nota = (t, mal) => this.j.etiqueta(t, v.clientX, v.clientY, mal);
    if (this.activa === 'calle' && this.opcion !== 'mejorar') {
      if (!this.inicio) { this.e.verGuia({ ok: true, a: red.ajustar(m.x, m.y), tipo: this.opcion }); return nota('Toca para empezar la calle'); }
      const f = this.destino(m), s = red.estudiar(this.inicio.x, this.inicio.y, f.x, f.y, this.opcion);
      s.coste *= P.mod('costeCalle', 1);
      const cara = s.ok && s.coste > P.dinero;
      this.e.verGuia({ ...s, ok: s.ok && !cara, tipo: this.opcion });
      return nota(s.ok ? (cara ? `No hay dinero: ${pts(s.coste)}` : `${Math.round(s.largo)} m · ${pts(s.coste)}${s.puente ? ' · con puente' : ''}`) : s.motivo, !s.ok || cara);
    }
    if (this.activa === 'zona') return this.pintando ? this.arrastra(m) : this.marca(red.parcelaEn(m.x, m.y));
    if (this.activa === 'servicio') { const p = red.parcelaEn(m.x, m.y), libre = p && !p.f && !p.n && !p.obra; this.marca(p, libre ? '#2e8540' : '#c0341d'); return nota(libre ? pts(SERVICIOS[this.opcion].coste) : 'Elige una parcela libre junto a una calle', !libre); }
    if (this.activa === 'derribar' || this.opcion === 'mejorar') {
      const p = this.activa === 'derribar' && red.parcelaEn(m.x, m.y), t = !(p && p.z) && red.tramoEn(m.x, m.y);
      if (p && p.z) { this.marca(p, '#c0341d'); return nota('Derribar', true); }
      if (t) { this.e.verGuia({ color: this.activa === 'derribar' ? '#c0341d' : '#2e8540', tramo: { a: red.nodos.get(t.a), b: red.nodos.get(t.b), medio: TIPOS[t.tipo].medio } }); return nota(this.activa === 'derribar' ? 'Quitar esta calle' : t.tipo < 3 ? `Pasar a ${TIPOS[t.tipo + 1].nombre.toLowerCase()}: ${pts(Math.max(0.6, TIPOS[t.tipo + 1].coste - TIPOS[t.tipo].coste) * t.largo * (t.puente ? 5 : 1) * P.mod('costeCalle', 1))}` : 'Ya es lo más ancha posible', this.activa === 'derribar' || t.tipo > 2); }
      this.e.verGuia(null); return this.j.etiqueta(null);
    }
    if (this.activa === 'bus') { const n = this.cruce(m); this.e.verGuia(n ? { ok: true, a: { ...n, nodo: n.id }, tipo: 0 } : null); return nota(n ? 'Poner parada' : 'Busca un cruce', !n); }
  }

  marca(p, color = '#ffffff') { this.e.verGuia(p ? { parcela: p, color } : null); }

  cruce(m) {
    let r = null, d = 70;
    for (const n of this.j.P.red.nodos.values()) { const e = Math.hypot(n.x - m.x, n.y - m.y); if (e < d) { d = e; r = n; } }
    return r;
  }

  /** Pinta también lo que queda entre dos posiciones, por si el dedo va deprisa. */
  arrastra(m) {
    const u = this.ultimo, n = Math.min(80, Math.ceil(Math.hypot(m.x - u.x, m.y - u.y) / 8));
    for (let i = 1; i <= n; i++) this.pinta({ x: u.x + ((m.x - u.x) * i) / n, y: u.y + ((m.y - u.y) * i) / n });
    this.ultimo = m;
  }

  pinta(m) {
    const p = this.j.P.red.parcelaEn(m.x, m.y);
    const { z, d, e } = this.norma;
    if (p && this.j.P.zonificar(p, z, d, e)) { this.zonas(); this.j.hecho('zona', z); }
  }

  sube(v) {
    const estaba = this.dedos.delete(v.pointerId);
    if (!estaba || this.multi) { if (!this.dedos.size) this.multi = false; return; }
    this.pintando = false;
    const toque = !this.movido;
    if (this.boton === 2) { if (toque) this.cancelar(); return; }
    if (this.boton !== 0) return;
    const m = this.e.punto(v.clientX, v.clientY), { P } = this.j, red = P.red;
    if (!m) return;
    if (this.activa === 'mirar') { if (toque) this.j.mirar(red.parcelaEn(m.x, m.y), red.tramoEn(m.x, m.y, 6), m); return; }
    if (this.activa === 'calle' && this.opcion !== 'mejorar') {
      if (this.recien && toque) { this.recien = false; return; } // primer toque: solo marca el inicio
      this.recien = false;
      const f = this.destino(m), r = P.calle(this.inicio.x, this.inicio.y, f.x, f.y, this.opcion);
      if (r.ok) { const seguir = toque && v.pointerType === 'mouse'; this.inicio = seguir ? red.ajustar(r.b.x, r.b.y, 5) : null; if (!seguir) { this.e.verGuia(null); this.j.etiqueta(null); } this.j.hecho('calle'); } else { this.j.avisa(r.motivo); if (!toque) { this.inicio = null; this.e.verGuia(null); } }
      return;
    }
    if (!toque) return;
    if (this.activa === 'servicio') { const p = red.parcelaEn(m.x, m.y); if (P.servicio(p, this.opcion)) { this.zonas(); this.j.hecho('servicio'); } else this.j.avisa(P.dinero < SERVICIOS[this.opcion].coste ? 'No hay dinero suficiente' : 'Ahí no se puede construir'); }
    if (this.activa === 'derribar') { const p = red.parcelaEn(m.x, m.y), t = red.tramoEn(m.x, m.y); if (p && p.z !== ZONA.LIBRE) P.demolerParcela(p); else if (t) { P.demolerCalle(t); this.e.verGuia(null); } this.j.hecho('derribar'); }
    if (this.activa === 'calle') { const t = red.tramoEn(m.x, m.y); if (t && t.tipo < 3 && !P.mejorar(t, t.tipo + 1)) this.j.avisa('No hay dinero suficiente'); this.j.hecho('mejorar'); }
    if (this.activa === 'bus') {
      const n = this.cruce(m);
      if (!n) return;
      if (!this.linea) { if (P.lineas.length >= 4) return this.j.avisa('En esta época, cuatro líneas como mucho'); this.linea = { paradas: [], buses: 3 }; P.lineas.push(this.linea); }
      if (this.linea.paradas.at(-1) !== n.id) this.linea.paradas.push(n.id);
      this.j.hecho('bus');
    }
  }

  cerrarLinea() {
    const { P } = this.j;
    if (this.linea && this.linea.paradas.length < 2) P.lineas = P.lineas.filter((l) => l !== this.linea);
    this.linea = null;
  }
}
