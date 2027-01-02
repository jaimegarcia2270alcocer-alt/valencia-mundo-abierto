// Lo que hace cada herramienta al tocar el mapa.
import { pts } from './formato.js';
import { TIPOS, ZONA } from '../simulacion/red.js';
import { PRECIO_CAMPO, PRECIO_CRUCE, PRECIO_MURO, PRECIO_ZONA } from '../simulacion/partida.js';
import { CENTROS, TAMANOS } from '../simulacion/rotondas.js';
import { pideLogro, quienAbre } from '../simulacion/avance.js';
import { vecinosDe } from '../simulacion/trabajo.js';
import { suena } from './sonido.js';
import { CLASES_CASA, SERVICIOS } from '../simulacion/economia.js';
import { OBRAS_TIERRA, PRECIO_BAJAR, PRECIO_SUBIR, relieve } from '../simulacion/agua.js';
import { pasada, PRECIO_ESTUDIO } from '../simulacion/riadas.js';
import { TRANSPORTE } from '../simulacion/trafico.js';
import { acercar, encajar, PARKING, ponerSitio, SITIOS } from '../simulacion/sitios.js';
import { PROYECTOS } from '../simulacion/politica.js';
import { CUADRO, pintar } from '../simulacion/distritos.js';
import { PRECIO_BICI, PRECIO_PEATONAL } from '../simulacion/partida.js';
import { CUIDADO_NIVEL, NIVELES } from '../simulacion/niveles.js';
import { COLOR_ZONA } from '../vista/edificios.js';
import { TEMAS } from '../simulacion/catalogo.js';
import { PRECIO_CABLE, PRECIO_POSTE, VANO } from '../simulacion/electrica.js';
import { miniatura as foto } from './miniaturas.js';

export const USOS = [[1, 'Casas'], [2, 'Comercios'], [3, 'Industria'], [6, 'Oficinas'], [4, 'Huerta'], [0, 'Quitar']], DENSIDAD = ['Baja', 'Media', 'Alta'];
const ALTURAS = { 1: ['casas bajas', 'fincas de pisos', 'bloques altos'], 2: ['tiendas', 'tiendas con pisos', 'oficinas'], 3: ['talleres', 'naves', 'fábricas'], 6: ['bajas', 'bloques', 'torres'] };

const pide = (P, k) => { if (P.abierto(k)) return ''; const l = quienAbre(k); return l ? `Con ${pideLogro(l)}` : 'Más adelante'; }; // por qué está cerrado algo
const plantas = (P, f) => Object.entries(SERVICIOS).filter(([, s]) => f(s)).map(([v, s]) => ({ v, foto: foto(v), t: s.nombre, s: `${pts(s.coste)} y ${pts(s.mes)} al mes`, no: pide(P, v) || (s.desde && P.anyo() < s.desde && !P.libre ? `Desde ${s.desde}` : '') || (s.pide && !P.hechos.includes(s.pide) ? 'Necesita un proyecto' : '') }));
const pago = (P) => !P.abierto('expropiar') ? [] : [{ v: 'justo', t: 'Expropiar', s: P.justo ? `a precio justo: ${pts(PRECIO_CAMPO.justo)}` : `barato: ${pts(PRECIO_CAMPO.poco)}, y se enfadan`, si: P.justo }];

/** Maneras de trazar una calle. */
export const FORMAS = [['recta', 'Recta', 'se alinea sola'], ['curva', 'Curva suave', 'sigue la calle y dobla'], ['manzanas', 'Manzanas', 'de esquina a esquina'], ['mano', 'A mano', 'sin ayuda']];

export const CATALOGO = {
  mirar: { nombre: 'Mirar', icono: 'mirar', color: '#5b6480' },
  calle: { nombre: 'Calles', icono: 'calle', color: '#6b6f78', op: (P, h) => [...TIPOS.slice(0, 4).map((t, i) => ({ v: i, t: t.nombre, s: i ? `${pts(t.coste * 100)} cada 100 m` : 'barato, sin agua ni luz', no: i > 1 && pide(P, `calle${i}`) })), { v: 'mejorar', t: 'Ensanchar', s: 'sube de categoría' }, null,
    ...FORMAS.map(([v, t, n]) => ({ v: `f-${v}`, t, s: n, dibujo: v, si: h.forma === v && typeof h.opcion === 'number' })), null,
    ...NIVELES.map(([v, t, n]) => ({ v: `n${v}`, t, s: n, dibujo: `n${v}`, si: h.nivel === v && typeof h.opcion === 'number', no: v ? pide(P, 'niveles') : '' })), { v: 'paso1', t: 'Paso elevado', s: 'toca un cruce con avenida', dibujo: 'n1', no: pide(P, 'niveles') }, { v: 'paso-1', t: 'Paso subterráneo', s: 'toca un cruce con avenida', dibujo: 'n-1', no: pide(P, 'niveles') }, null,
    { v: 'semaforo', t: 'Semáforo', s: pts(PRECIO_CRUCE[1]), no: pide(P, 'semaforo') }, { v: 'rotonda', t: 'Rotonda', s: `de ${pts(TAMANOS[2.5].coste)} a ${pts(TAMANOS[16].coste)}`, no: pide(P, 'rotonda') }, { v: 'peatonal', t: 'Peatonal', s: `${pts(PRECIO_PEATONAL * 100)} cada 100 m`, no: pide(P, 'peatonal') }, P.abierto('bici') && { v: 'bici', t: 'Carril bici', s: `${pts(PRECIO_BICI * 100)} cada 100 m` }, ...pago(P),
    ...(h.opcion === 'rotonda' ? [null, { v: 'r-0', t: 'A medida', s: 'la mayor que quepa', dibujo: 'rot', si: !h.rot.e }, ...Object.entries(TAMANOS).sort((a, b) => a[0] - b[0]).map(([e, T]) => ({ v: `r-${e}`, t: T.nombre, s: pts(T.coste), dibujo: `rot${e}`, si: h.rot.e === +e })), null,
      ...Object.entries(CENTROS).map(([k, C]) => ({ v: `c-${k}`, t: C.nombre, s: C.coste ? `${pts(C.coste)}: ${C.s}` : C.s, dibujo: `c-${k}`, si: (h.rot.k ?? 'jardin') === k, no: C.desde && P.anyo() < C.desde && !P.libre ? `Desde ${C.desde}` : '' }))] : [])].filter((o) => o !== false) },
  zona: { nombre: 'Zonas', icono: 'casas', color: '#3f9a3a', op: (P, h) => {
    const N = h.norma; if (!P.abierto(`zona${N.z}`)) N.z = 1; while (N.d > 1 && !P.abierto(`d${N.d}`)) N.d--; if (!P.abierto('clases') || !P.abierto(`e${N.e}`)) N.e = 1; const { z, d, e } = N, filas = [USOS.filter(([v]) => v !== 6 || P.abierto('zona6')).map(([v, t]) => ({ v: `z${v}`, foto: v && foto(v === 4 ? 'z4' : `z${v}-1${v === 1 ? '-1' : ''}`), t, c: v ? COLOR_ZONA[v][1] : '#fff', s: v ? `${pts(PRECIO_ZONA[v])} la parcela` : 'solo suelo sin obras', si: v === z, no: pide(P, `zona${v}`) }))];
    if (z > 0 && z !== 4) filas.push([...DENSIDAD.map((t, i) => ({ v: `d${i + 1}`, foto: foto(`z${z}-${i + 1}${z === 1 ? `-${e}` : ''}`), t: `Densidad ${t.toLowerCase()}`, c: COLOR_ZONA[z][i], s: ALTURAS[z][i], si: d === i + 1, no: pide(P, `d${i + 1}`) })), ...pago(P)]);
    if (z === 1 && P.abierto('clases')) filas.push(CLASES_CASA.map((c, i) => ({ v: `e${i}`, foto: foto(`z1-${d}-${i}`), t: `Vivienda ${c.nombre.toLowerCase()}`, s: i === 3 ? 'pide jardín, servicios y silencio' : `viven ${vecinosDe(i)}`, si: e === i, no: pide(P, `e${i}`) })));
    return filas.flatMap((f, i) => (i ? [null, ...f] : f)); // null separa las filas
  } },
  agua: { nombre: 'Agua', icono: 'agua', color: '#1f86c9', op: (P) => plantas(P, (s) => s.agua) },
  luz: { nombre: 'Luz', icono: 'luz', color: '#dd9a0a', op: (P) => [...plantas(P, (s) => s.luz || s === SERVICIOS.enlace), ...(P.abierto('poste') ? [{ v: 'poste', t: 'Tender postes', dibujo: 'poste', s: `${pts(PRECIO_POSTE)} cada uno, y ${pts(PRECIO_CABLE * 1000)} por km de cable` }] : [])] },
  servicio: { nombre: 'Servicios', icono: 'servicio', color: '#9b59a8', op: (P, h) => {
    const T = Object.entries(TEMAS).map(([k, t]) => { const l = plantas(P, (s) => !s.grupo && (s.tema ?? 'vida') === k); return { k, t, l, n: l.filter((o) => !o.no).length }; }).filter((x) => x.n), total = T.reduce((s, x) => s + x.n, 0);
    if (total < 9) return plantas(P, (s) => !s.grupo); if (!T.some((x) => x.k === h.tema)) h.tema = T[0].k;
    return [...T.map((x) => ({ v: `t-${x.k}`, t: x.t, s: `${x.n} ${x.n === 1 ? 'edificio' : 'edificios'}`, si: x.k === h.tema, tema: true })), null, ...T.find((x) => x.k === h.tema).l];
  } },
  terreno: { nombre: 'Terreno', icono: 'terreno', color: '#a4692f', op: (P) => { const c = P.precioTerreno(); return [{ v: 'comprar', t: 'Comprar terreno', s: `${pts(c.dinero)} y ${c.puntos} de desarrollo`, si: true }]; } },
  bus: { nombre: 'Transporte', icono: 'bus', color: '#c8342b', op: (P) => [...Object.entries(TRANSPORTE).filter(([, T]) => !T.cap || P.abierto(T.cap)).map(([v, T]) => ({ v, t: T.nombre, s: T.km ? `${pts(T.km)} por km y ${pts(T.parada)} por parada` : `${pts(T.unidad)} al mes cada uno` })), { v: 'fin', t: 'Terminar línea', s: 'Toca antes los cruces' }] },
  sitio: { nombre: 'Accesos', icono: 'camion', color: '#3a6ea5', op: (P, h) => [...(PROYECTOS[h.opcion] ? [{ v: h.opcion, t: SITIOS[h.opcion].nombre, s: 'toca dónde va', si: true }, { v: 'gira', t: 'Girar', s: 'o la tecla R', dibujo: 'gira' }] : []), ...(P.sitios.aeropuerto || P.sitios.trengrau ? [{ v: 'parking', t: 'Aparcamiento de trabajadores', s: `${PARKING.plazas} plazas: ${pts(PARKING.dinero)} y ${pts(PARKING.mes)} al mes` }] : [])] },
  distrito: { nombre: 'Distritos', icono: 'distrito', color: '#7a5ba6', op: (P) => [...P.distritos.map((d) => ({ v: `n${d.id}`, t: d.nombre, c: d.color, s: 'pinta arrastrando' })), { v: 'n0', t: 'Borrar', s: 'quita lo pintado' }, { v: 'normas', t: 'Normas', s: 'abre el panel' }] },
  rio: { nombre: 'Río', icono: 'rio', color: '#2f7f9b', op: () => [{ v: 'estudio', t: 'Estudio', s: `${pts(PRECIO_ESTUDIO)}: enseña por dónde entraría` }, null,
    ...Object.entries(OBRAS_TIERRA).map(([v, [alto, t, s]]) => ({ v, t, s, dibujo: v, precio: alto }))] },
  derribar: { nombre: 'Derribar', icono: 'derribar', color: '#b5402f' },
};
const sube = (t) => (t.tipo === 4 ? 1 : t.tipo + 1); // una calle vieja ensanchada pasa a calle normal
const PASOS = { paso1: 1, 'paso-1': -1 };
const PINTA = ['zona', 'distrito', 'rio'], PLANTA = ['agua', 'luz', 'servicio'], CRUCES = { semaforo: 1, rotonda: 2 };

export class Herramientas {
  constructor(escena, juego) {
    this.e = escena; this.j = juego; this.activa = 'mirar'; this.opcion = 0; this.norma = { z: 1, d: 1, e: 1 }; this.forma = 'recta'; this.nivel = 0; this.rot = {}; this.giros = {}; this.inicio = null; this.linea = null; this.pintando = false; this.dedos = new Map();
    const c = escena.lienzo;
    c.addEventListener('pointerdown', (v) => this.baja(v));
    c.addEventListener('pointermove', (v) => this.mueve(v));
    addEventListener('pointerup', (v) => this.sube(v));
    addEventListener('pointercancel', (v) => { this.dedos.delete(v.pointerId); this.pintando = false; });
    c.addEventListener('pointerleave', (v) => { if (v.pointerType !== 'mouse') return; // al levantar el dedo el móvil también dice «ha salido», y se borraba lo que espera el ✓
      this.j.etiqueta(null); if (!this.inicio) this.e.verGuia(null); });
    c.addEventListener('contextmenu', (v) => v.preventDefault());
    this.elegir('mirar');
  }

  /** Las que se ponen con un toque. Con el dedo quedan a la espera del ✓; las que pintan no gastan y van directas. */
  get porToque() { return this.activa !== 'mirar' && !this.traza && !PINTA.includes(this.activa); }

  elegir(k, op) {
    const antes = k === this.activa && this.porToque && op !== undefined ? this.pend?.m : null; this.pend = this.dicho = this.iman = this.sitio = null; // al cambiar de edificio, el nuevo se queda donde estaba el otro
    if (this.activa === 'bus') this.cerrarLinea();
    this.activa = k; this.opcion = op ?? ({ servicio: 'escuela', agua: 'pozo', luz: 'caseta', terreno: 'comprar', sitio: 'parking', rio: 'dique4', bus: 'bus', distrito: `n${this.j.P?.distritos.at(-1)?.id ?? 0}` }[k] ?? 1); this.inicio = null; this.pintando = false;
    const suelto = k === 'mirar', c = this.e.control; // botones de three: 0 girar, 1 acercar, 2 mover
    c.mouseButtons = { LEFT: suelto ? 2 : -1, MIDDLE: 2, RIGHT: 0 };
    this.e.dedos.libre = suelto || this.porToque; this.e.dedos.doblar = suelto;
    this.e.lienzo.classList.toggle('dibuja', !suelto);
    this.e.verGuia(null); this.j.etiqueta(null);
    this.zonas(); if (antes) this.aguarda(antes);
  }

  zonas() {
    const P = this.j.P, k = this.activa; this.e.riada.mapa(relieve(P), k === 'rio' ? P.mapaRio : null); this.pasada = null;
    this.e.edificios.verZonas(P.red, k === 'zona' ? 'todo' : [...PLANTA, 'calle'].includes(k) ? 'libre' : false, k === 'zona' && [0, 4].includes(this.norma.z));
    this.e.calles.verTuneles(['calle', 'derribar'].includes(k)); this.e.verDistritos(P, k === 'distrito');
    this.e.verTierra(k === 'zona' && this.norma.z === 4);
    const capa = `${['calle', 'zona', 'terreno'].includes(k)}${k === 'terreno'}${P.red.terrenos.size}`;
    if (capa !== this.capa || P !== this.capaDe) { this.capa = capa; this.capaDe = P; this.e.verTerreno(P.red, ['calle', 'zona', 'terreno'].includes(k), k === 'terreno'); }
  }

  cancelar() { if (this.inicio || this.pend?.l) { this.inicio = this.pend = this.pasada = null; this.j.confirma(); this.e.verGuia(null); this.j.etiqueta(null); } else this.j.elegir('mirar'); }

  /** La calle que saldría si se soltara aquí: sus trozos, las líneas de ayuda y lo que se cuenta al lado del ratón. */
  trazo(m) {
    const { red } = this.j.P; let a = this.inicio; if ((a.tramo && !red.tramos.has(a.tramo)) || (a.nodo && !red.nodos.has(a.nodo))) a = this.inicio = red.ajustar(a.x, a.y, 24, this.nivel); // la calle de la que salía ya no está
    const seguido = (l) => l.slice(1).map((p, i) => [l[i], p]);
    if (this.forma === 'manzanas') { const { pares, cuantas } = red.manzanas(a, m.x, m.y); return { pares, nota: cuantas === 1 ? 'una manzana' : `${cuantas} manzanas` }; }
    if (this.forma === 'curva') { const { puntos, giro } = red.arco(a, m.x, m.y, this.nivel); return { pares: seguido(puntos), puntos, nota: giro ? `gira ${giro}°` : 'recta' }; }
    const b = this.forma === 'mano' ? red.ajustar(m.x, m.y, 24, this.nivel) : red.guiar(a, m.x, m.y, this.nivel);
    return { pares: [[a, b]], puntos: [a, b], guias: b.guias, nota: b.nota };
  }

  get ancho() { return Math.min(40, Math.max(14, this.metros(20))); } // lo cerca que hay que apuntar a una calle

  get traza() { return this.activa === 'calle' && typeof this.opcion === 'number'; }

  baja(v) {
    this.dedos.set(v.pointerId, v);
    this.desde = [v.clientX, v.clientY]; this.cuando = performance.now(); this.boton = v.button; this.movido = false;
    const dedo = v.pointerType !== 'mouse'; this.j.conDedo(dedo);
    if (this.dedos.size > 1) { this.pintando = false; this.espera = null; this.j.etiqueta(null); if (this.recien || !dedo) this.inicio = null; this.recien = false; if (!this.pend) this.e.verGuia(null); this.multi = true; if (this.porToque) this.e.dedos.libre = true; return; }
    this.multi = false; this.espera = null;
    if (v.button !== 0 || this.activa === 'mirar') return;
    if (this.j.P.crecida) return this.j.avisa('Con el agua en la calle no se puede construir');
    this.j.plegar();
    if (dedo && this.porToque) { // un dedo mueve el mapa, salvo que coja lo que está a la espera
      const o = PLANTA.includes(this.activa) && this.sitio || this.pend?.m, q = this.pend && this.e.enPantalla(o.x, o.y); this.agarra = !!q && Math.hypot(q[0] - v.clientX, Math.max(0, q[1] - 70 - v.clientY, v.clientY - q[1])) < 56; this.e.dedos.libre = !this.agarra; return;
    }
    const m = this.e.punto(v.clientX, v.clientY);
    if (!m) return;
    if (this.traza && !this.inicio) { this.inicio = this.j.P.red.ajustar(m.x, m.y, 24, this.nivel); this.recien = true; }
    if (PINTA.includes(this.activa)) { this.ultimo = m; if (v.pointerType === 'mouse') { this.pintando = true; this.retrata(); this.pinta(m); } else { this.espera = m; this.pend = this.pasada = null; } } // con el dedo se espera, por si llega otro para mover el mapa
  }

  /** Con el dedo, al arrastrar se apunta un poco por encima, para que la yema no tape lo que se construye. Un toque va justo donde se toca. */
  apunta(v) {
    if (v.pointerType === 'mouse' || !this.desde || !(this.traza || (this.agarra && this.porToque))) return [v.clientX, v.clientY];
    return [v.clientX, v.clientY - Math.min(58, Math.max(0, Math.hypot(v.clientX - this.desde[0], v.clientY - this.desde[1]) - 7) * 0.8)];
  }

  mueve(v) {
    if (this.desde && Math.hypot(v.clientX - this.desde[0], v.clientY - this.desde[1]) > (v.pointerType === 'mouse' ? 7 : 14)) this.movido = true; // la yema resbala más que el ratón
    if (this.multi && this.dedos.size) return;
    if (v.pointerType !== 'mouse' && (this.activa === 'mirar' || (this.porToque && !this.agarra) || !this.dedos.size)) return;
    const [ax, ay] = this.apunta(v), m = this.e.punto(ax, ay);
    if (!m) return;
    if (this.espera && this.movido) { this.pintando = true; this.retrata(); this.pinta(this.espera); this.espera = null; }
    this.mira(m, ax, ay);
  }

  /** Enseña lo que pasaría en ese punto y cuánto cuesta. */
  mira(m, ax, ay) {
    const { P } = this.j, red = P.red; this.dicho = null;
    const nota = (t, mal) => { this.dicho = { t, mal: !!mal }; this.j.etiqueta(t, ax, ay, mal); };
    if (this.traza) {
      if (!this.inicio) { this.e.verGuia({ ok: true, a: red.ajustar(m.x, m.y, 24, this.nivel), tipo: this.opcion }); return nota('Toca para empezar la calle'); }
      const T = this.trazo(m), alto = T.puntos ? this.nivel : 0, s = P.estudiarPares(T.pares, this.opcion, alto, !!T.puntos);
      this.e.verGuia({ ...s, puntos: T.puntos ? [T.puntos[0], T.puntos.at(-1)] : [this.inicio], guias: T.guias, tipo: this.opcion });
      return nota(s.ok ? `${alto ? `${NIVELES.find((n) => n[0] === alto)[1].toLowerCase()} · ` : ''}${T.nota ? `${T.nota} · ` : ''}${Math.round(s.largo)} m · ${pts(s.coste)} y ${pts(s.largo * TIPOS[this.opcion].cuidado * (alto ? CUIDADO_NIVEL(alto) : 1))} al mes${s.campos ? ` · expropias ${s.campos} ${s.campos === 1 ? 'campo' : 'campos'}` : ''}${s.puente ? ' · con puente' : ''}` : s.motivo, !s.ok);
    }
    if (PASOS[this.opcion] && this.activa === 'calle') { const n = this.cruce(m, Math.max(45, this.metros(36))), T = n && P.trazaPaso(n, PASOS[this.opcion]), mal = !n ? 'Busca un cruce' : T.motivo || T.e.motivo; this.e.verGuia(T?.e?.partes ? { ...T.e, puntos: T.puntos, tipo: 1 } : n ? { ok: false, a: { ...n, nodo: n.id }, tipo: 0 } : null); return nota(mal || `${PASOS[this.opcion] > 0 ? 'Paso elevado' : 'Paso subterráneo'}: ${pts(T.e.coste)}`, !!mal); }
    if (CRUCES[this.opcion] && this.activa === 'calle') {
      const n = this.cruce(m, Math.max(45, this.metros(36))), c = CRUCES[this.opcion], { T, quita } = this.estudiaCruce(n, c), ok = n && !T.motivo;
      this.e.verGuia(n ? { ok, a: { ...n, nodo: n.id }, tipo: 0, radio: ok && T.e ? P.red.radioRotonda(n, T.e) : 0 } : null);
      return nota(!n ? 'Busca un cruce' : T.motivo || (quita ? 'Quitar' : T.e ? `${T.cambia ? 'Cambiar a ' : ''}${T.cambia ? TAMANOS[T.e].nombre.toLowerCase() : TAMANOS[T.e].nombre}${T.k === 'jardin' ? '' : ` con ${CENTROS[T.k].nombre.toLowerCase()}`}: ${pts(T.coste)}${T.e < 9 && !this.rot.e && !T.cambia ? '. Es lo que cabe' : ''}` : pts(T.coste)), !ok);
    }
    if (this.activa === 'sitio') {
      const e = this.obra = this.sitia(m), k = this.opcion, p = PROYECTOS[k], total = e.dinero + (p?.dinero ?? 0), falta = e.ok && P.dinero < total; this.e.verGuia({ obra: { ...e, ok: e.ok && !falta }, ok: e.ok && !falta }); if (!e.ok) return nota(e.motivo, true); if (falta) return nota(`Cuesta ${pts(total)}: te falta dinero`, true);
      return nota([`${SITIOS[k].nombre}: ${pts(total)}`, k === 'parking' ? `a ${Math.round(Math.hypot(e.s.x - m.x, e.s.y - m.y)) < 90 ? 'pie de calle' : 'la calle más cercana'}` : `a ${(e.lejos / 1000).toFixed(1).replace('.', ',')} km del centro`, e.casas && `tiras ${e.casas} ${e.casas === 1 ? 'edificio' : 'edificios'}`, e.oyen > 20 && `${Math.round(e.oyen)} vecinos oirán los aviones`].filter(Boolean).join(' · '));
    }
    if (this.activa === 'terreno') { const b = red.bloque(m.x, m.y), k = b.join(), mal = red.terrenos.has(k) ? 'Este ya es tuyo' : P.pegaTerreno(k); this.e.verGuia({ bloque: b, bloques: (red.vella.includes(k) ? red.vella : red.albufera.includes(k) ? red.albufera : null)?.map((q) => q.split(',').map(Number)), color: mal ? '#c0341d' : '#5fd06a' }); const c = P.precioTerreno(k); return nota(mal || `${red.vella.includes(k) ? 'Comprar la Ciutat Vella entera' : 'Comprar este terreno'}: ${pts(c.dinero)} y ${c.puntos} de desarrollo`, !!mal); }
    if (this.activa === 'zona') return this.pintando ? this.arrastra(m) : this.marca(red.parcelaEn(m.x, m.y));
    if (this.activa === 'rio') {
      if (!OBRAS_TIERRA[this.opcion]) return; if (this.pintando) this.pasada = [...(this.pasada ?? []), m];
      const e = P.estudiarTierra(pasada(P, this.pend?.l ?? (this.pintando ? this.pasada : [m])), this.opcion), R = relieve(P), de = (l) => l.map((k) => R.centro(k));
      this.e.verGuia({ casillas: [[de(e.bien), e.ok ? '#e9c46a' : '#b9a27a'], [de(e.mal), '#c0341d']] });
      return nota(e.bien.length ? `${OBRAS_TIERRA[this.opcion][1]}: ${e.bien.length * 40} m · ${pts(e.coste)}${e.puertas ? ` · ${e.puertas} ${e.puertas === 1 ? 'compuerta' : 'compuertas'}` : ''}${e.campos.length ? ` · expropias ${e.campos.length}` : ''}${e.coste > P.dinero ? ' · no hay dinero' : ''}` : e.motivo || 'Ya está así', !e.ok);
    }
    if (this.activa === 'distrito') { if (this.pintando) return this.arrastra(m); const a = Math.floor(m.x / CUADRO) * CUADRO, b = Math.floor(m.y / CUADRO) * CUADRO; this.e.verGuia({ cuadro: [a, b, CUADRO], color: '#ffffff' }); return; }
    if (this.activa === 'calle' && this.opcion === 'peatonal') { const t = red.tramoEn(m.x, m.y, this.ancho), mal = P.pegaPeatonal(t); this.e.verGuia(t ? { color: mal ? '#c0341d' : '#e0b04a', tramo: { a: red.nodos.get(t.a), b: red.nodos.get(t.b), medio: TIPOS[t.tipo].medio } } : null); return nota(mal || (t.peatonal ? 'Devolver los coches' : `Calle peatonal: ${pts(t.largo * PRECIO_PEATONAL)}. Pasan ${Math.round(t.pie ?? 0)} a pie`), !!mal); }
    if (this.activa === 'calle' && this.opcion === 'bici') { const t = red.tramoEn(m.x, m.y, this.ancho), mal = P.pegaBici(t); this.e.verGuia(t ? { color: mal ? '#c0341d' : '#c0452c', tramo: { a: red.nodos.get(t.a), b: red.nodos.get(t.b), medio: TIPOS[t.tipo].medio } } : null); return nota(mal || (t.bici ? 'Quitar el carril bici' : `Carril bici: ${pts(t.largo * PRECIO_BICI)}`), !!mal); }
    if (this.opcion === 'poste') { const e = P.estudiarCable(m.x, m.y); this.e.verGuia({ cable: e, ok: e.ok }); return nota(e.ok ? `${e.nuevos.length} ${e.nuevos.length === 1 ? 'poste' : 'postes'} · ${Math.round(e.largo)} m · ${pts(e.coste)}${e.b ? ' · llega' : ''}` : `${e.motivo}${e.largo ? ` · ${Math.round(e.largo)} m hasta el cable más cercano` : ''}`, !e.ok); }
    if (PLANTA.includes(this.activa)) { const { p, mal } = this.solar(m); this.previa(p, m, mal); return nota(mal || `${SERVICIOS[this.opcion].nombre}: ${pts(SERVICIOS[this.opcion].coste)}${SERVICIOS[this.opcion].mes > 0 ? ` y ${pts(SERVICIOS[this.opcion].mes)} al mes` : ''}${p.n ? ' · expropias un campo' : ''}`, !!mal); }
    if (this.activa === 'derribar' || this.opcion === 'mejorar') {
      if (this.activa === 'derribar' && P.quitarPoste(m.x, m.y, true)) { this.e.verGuia({ ok: false, a: m, tipo: 0 }); return nota('Quitar este poste', true); }
      const w = this.activa === 'derribar' && red.muroEn(m.x, m.y); if (w) { const mal = P.pegaMuro(w.i, 'derribar'); this.e.verGuia({ muro: w, color: '#c0341d' }); return nota(mal || `Derribar este trozo de muralla: ${pts(PRECIO_MURO.derribar)}`, true); }
      const p = this.activa === 'derribar' && red.parcelaEn(m.x, m.y), t = !(p && p.z) && red.tramoEn(m.x, m.y, this.activa === 'derribar' ? 14 : this.ancho, this.activa === 'derribar');
      if (p && p.z) { this.marca(p, '#c0341d'); return nota('Derribar', true); }
      if (t) { this.e.verGuia({ color: this.activa === 'derribar' ? '#c0341d' : '#2e8540', tramo: { a: red.nodos.get(t.a), b: red.nodos.get(t.b), medio: TIPOS[t.tipo].medio } }); return nota(this.activa === 'derribar' ? t.nivel < 0 ? 'Quitar este túnel' : t.nivel ? 'Quitar este puente' : 'Quitar esta calle' : t.tipo !== 3 ? `Pasar a ${TIPOS[sube(t)].nombre.toLowerCase()}: ${pts(Math.max(0.6, TIPOS[sube(t)].coste - TIPOS[t.tipo].coste) * t.largo * (t.puente ? 5 : 1) * P.mod('costeCalle', 1))}` : 'Ya es lo más ancha posible', this.activa === 'derribar' || t.tipo > 2); }
      this.e.verGuia(null); return this.j.etiqueta(null);
    }
    if (this.activa === 'bus') { const n = this.cruce(m); this.e.verGuia(n ? { ok: true, a: { ...n, nodo: n.id }, tipo: 0 } : null); const l = this.linea ?? { paradas: [], tipo: this.opcion === 'bus' ? undefined : this.opcion }, c = n && P.costeParada(l, n); return nota(!n ? 'Busca un cruce' : c === null ? 'No hay calles hasta ahí' : `Poner parada${c ? `: ${pts(c)}` : ''}`, !n || c === null); }
  }

  /** El aeropuerto, la estación o el aparcamiento si se soltara ahí. */
  sitia(m) { const { P } = this.j, k = this.opcion, q = k === 'parking' ? encajar(P, m.x, m.y) : { x: m.x, y: m.y, r: this.giros[k] ?? 0 }; this.donde = m; return acercar(P, k, q.x, q.y, q.r); }

  /** Gira lo que se está colocando un octavo de media vuelta. */
  gira() { const k = this.opcion; if (this.activa !== 'sitio' || !PROYECTOS[k]) return; this.giros[k] = (this.giros[k] ?? 0) + Math.PI / 12; suena('toque'); if (this.pend) this.aguarda(this.pend.m); else if (this.donde) { this.mira(this.donde, innerWidth / 2, innerHeight / 2); if (this.j.dedo) this.j.etiqueta(null); } }

  /** Metros que ocupan n píxeles con el acercamiento de ahora. */
  metros(n) { const { e } = this; return (n * 2 * e.distancia() * Math.tan((e.camara.fov * Math.PI) / 360)) / Math.max(1, e.lienzo.clientHeight); }

  /** Lo que haría un toque en ese cruce: poner, cambiar o, si ya está igual, quitar. */
  estudiaCruce(n, c) {
    if (!n) return {}; const { P } = this.j, T = P.estudiaCruce(n, c, this.rot), quita = n.c === c && (c !== 2 || T.motivo === 'Ya está puesta');
    return { quita, T: quita ? P.estudiaCruce(n, 0) : T };
  }

  /** El imán: el solar donde cae el edificio al apuntar cerca, sin acertar justo dentro. */
  solar(m) {
    const { P } = this.j, r = P.red.solarCerca(m.x, m.y, (p) => P.pegaServicio(p, this.opcion), Math.min(120, Math.max(48, this.metros(44))), this.iman);
    this.iman = r.mal ? null : r.p.id; return r;
  }

  /** El edificio elegido, ya en su sitio. Si no hay parcela, va con el ratón y mira como la última. */
  previa(p, m, mal) {
    const s = p && !p.f ? p : { x: m.x, y: m.y, r: this.giro ?? 0 }; this.giro = s.r; this.sitio = s;
    this.e.verGuia({ parcela: s === p ? p : null, color: mal ? '#c0341d' : '#2e8540', edificio: this.opcion, sitio: s, mal: !!mal });
  }

  marca(p, color = '#ffffff') { this.e.verGuia(p ? { parcela: p, color } : null); }

  cruce(m, margen = 70) {
    let r = null, d = margen;
    for (const n of this.j.P.red.nodos.values()) { if (n.nivel) continue; const e = Math.hypot(n.x - m.x, n.y - m.y); if (e < d) { d = e; r = n; } }
    return r;
  }

  /** Pinta también lo que queda entre dos posiciones, por si el dedo va deprisa. */
  arrastra(m) {
    const u = this.ultimo, n = Math.min(80, Math.ceil(Math.hypot(m.x - u.x, m.y - u.y) / 8));
    for (let i = 1; i <= n; i++) this.pinta({ x: u.x + ((m.x - u.x) * i) / n, y: u.y + ((m.y - u.y) * i) / n });
    this.ultimo = m;
  }

  pinta(m) {
    if (this.activa === 'rio') { (this.pasada ??= []).push(m); return; }
    if (this.activa === 'distrito') { if (pintar(this.j.P, +String(this.opcion).slice(1), m.x, m.y)) { this.e.verDistritos(this.j.P, true); suena('zona'); } return; }
    const p = this.j.P.red.parcelaEn(m.x, m.y);
    const { z, d, e } = this.norma, { red } = this.j.P;
    if (p && z > 0 && z < 4 && !red.tramos.get(p.t).tipo && !p.z) return this.j.avisa('Los caminos de tierra no llevan agua ni luz: abre una calle o ensancha el camino');
    if (p && this.j.P.zonificar(p, z, d, e)) { this.zonas(); this.j.hecho('zona', z); suena('zona'); }
  }

  sube(v) {
    const estaba = this.dedos.delete(v.pointerId);
    if (!estaba || this.multi) { if (!this.dedos.size) { if (this.multi && this.pend) this.aguarda(this.pend.m, this.pend.l); this.multi = false; } return; }
    this.pintando = false;
    const raton = v.pointerType === 'mouse', corrido = this.desde ? Math.hypot(v.clientX - this.desde[0], v.clientY - this.desde[1]) : 0;
    const toque = !this.movido || (raton && this.boton === 0 && (PLANTA.includes(this.activa) || (this.activa !== 'mirar' && corrido < 24 && performance.now() - this.cuando < 260))); // un clic con el pulso movido también vale; un edificio se pone donde se suelta
    if (this.boton === 2) { if (toque) this.cancelar(); return; }
    if (this.boton !== 0) return;
    const [ax, ay] = this.apunta(v), m = this.e.punto(ax, ay), { P } = this.j, red = P.red, dedo = v.pointerType !== 'mouse';
    if (!m) return;
    if (this.espera && toque) { this.retrata(); this.pinta(this.espera); } this.espera = null;
    if (this.activa === 'mirar') { if (toque) this.j.mirar(red.parcelaEn(m.x, m.y), red.tramoEn(m.x, m.y, 6), m); return; }
    if (dedo && this.activa !== 'zona' && this.activa !== 'distrito') {
      if (this.traza) { if (!this.inicio) return; if (this.recien && toque) { this.recien = false; suena('toque'); this.e.verGuia({ ok: true, a: this.inicio, tipo: this.opcion }); return this.j.confirma(); } this.recien = false; }
      else if (this.porToque && !toque && !this.agarra) return;
      suena('toque'); return this.aguarda(m, this.activa === 'rio' ? [...(this.pasada ?? []), m] : undefined);
    }
    this.hacer(m, toque, dedo);
  }

  /** Con el dedo: se queda puesto, sin pagar, hasta que se toque el ✓. */
  aguarda(m, l) { this.pend = { m, l }; this.mira(m, 0, 0); this.j.etiqueta(null); if (!this.dicho) this.pend = null; else if (PLANTA.includes(this.activa) && this.iman !== null && this.sitio) this.pend.m = { x: this.sitio.x, y: this.sitio.y }; this.j.confirma(); } // lo que se ve es lo que se pone, aunque luego se acerque el mapa

  /** El ✓. */
  confirmar() { const e = this.pend; if (!e || this.j.P.crecida) return; this.pend = null; this.pasada = e.l ?? null; this.dicho = null; this.hacer(e.m, true, true); this.inicio = null; this.e.verGuia(null); this.j.etiqueta(null); this.j.confirma(); }

  /** La partida justo antes de una obra, para poder deshacerla. Las líneas de transporte tienen su propio «Terminar». */
  retrata() { const { P } = this.j; this.foto = this.activa === 'bus' || this.activa === 'mirar' || P.crecida ? null : { texto: P.guardar(), semana: P.semana, que: this.activa }; }

  hacer(m, toque, dedo) { this.retrata(); this.obrar(m, toque, dedo); this.foto = null; }

  /** Lo hace de verdad: paga, construye y avisa. */
  obrar(m, toque, dedo) {
    const { P } = this.j, red = P.red;
    if (this.traza) {
      if (!this.inicio) return;
      if (this.recien && toque) { this.recien = false; suena('toque'); return; } // primer toque: solo marca el inicio
      this.recien = false;
      const T = this.trazo(m), r = T.puntos ? P.calles(T.puntos, this.opcion, this.nivel) : P.malla(T.pares, this.opcion), seguir = T.puntos && r.ok && toque && !dedo;
      if (r.ok) { this.inicio = seguir ? red.ajustar(r.b.x, r.b.y, 5, r.b.nivel) : null; if (!seguir) { this.e.verGuia(null); this.j.etiqueta(null); } suena('calle'); this.j.hecho('calle', this.opcion); } else { this.j.avisa(r.motivo); if (!toque) { this.inicio = null; this.e.verGuia(null); } }
      return;
    }
    if (this.activa === 'rio') {
      if (!OBRAS_TIERRA[this.opcion]) return; const r = P.moverTierra(pasada(P, dedo && this.pasada ? this.pasada : [...(this.pasada ?? []), m]), this.opcion); this.pasada = null; this.e.verGuia(null); if (dedo) this.j.etiqueta(null);
      if (!r.ok) return this.j.avisa(r.motivo || 'Ya está así'); if (r.mal.length) this.j.avisa(`${r.motivo}: queda un hueco de ${r.mal.length * 40} m`); suena('obra'); return this.j.hecho('derribar');
    }
    if (!toque) return;
    if (this.opcion === 'poste') { if (dedo) { this.e.verGuia(null); this.j.etiqueta(null); } const e = P.tenderCable(m.x, m.y); if (!e.ok) return this.j.avisa(e.motivo); suena('obra'); this.e.tendido.estado(P); return this.j.hecho('poste'); }
    if (PLANTA.includes(this.activa)) { const u = this.puesto; if (!dedo && u && performance.now() - u.t < 450 && Math.hypot(u.x - m.x, u.y - m.y) < 20) return; // un doble clic no pone dos
      const { p, mal } = this.solar(m); if (dedo) { this.e.verGuia(null); this.j.etiqueta(null); } if (mal) return this.j.avisa(mal); this.puesto = { ...m, t: performance.now() }; this.iman = null; P.servicio(p, this.opcion); this.e.verGuia(null); this.zonas(); suena('obra'); return this.j.hecho('servicio', this.opcion); }
    if (this.activa === 'sitio') {
      const e = this.sitia(m), k = this.opcion; if (!e.ok) return this.j.avisa(e.motivo); if (k === 'parking') ponerSitio(P, e); else if (!P.empezar(k, e.s)) return this.j.avisa(P.pega(k) || 'Te falta dinero');
      this.e.verGuia(null); this.j.etiqueta(null); suena('obra'); this.j.hecho(k === 'parking' ? 'servicio' : 'proyecto'); if (k !== 'parking') this.j.elegir('mirar'); return;
    }
    if (this.activa === 'terreno') { const k = red.bloque(m.x, m.y).join(), mal = red.terrenos.has(k) ? 'Este ya es tuyo' : P.pegaTerreno(k); if (mal) return this.j.avisa(mal); P.comprar(k); this.zonas(); suena('campana'); return this.j.hecho('terreno'); }
    if (this.activa === 'calle' && PASOS[this.opcion]) { const n = this.cruce(m, Math.max(45, this.metros(36))), mal = n ? P.paso(n, PASOS[this.opcion]) : 'Busca un cruce'; if (mal) return this.j.avisa(mal); this.e.verGuia(null); suena('calle'); return this.j.hecho('calle', 1); }
    if (this.activa === 'calle' && CRUCES[this.opcion]) { const n = this.cruce(m, Math.max(45, this.metros(36))), c = CRUCES[this.opcion], mal = n ? P.cruce(n, this.estudiaCruce(n, c).quita ? 0 : c, this.rot) : 'Busca un cruce'; if (mal) return this.j.avisa(mal); suena('obra'); return this.j.hecho('mejorar'); }
    if (this.activa === 'derribar' && P.quitarPoste(m.x, m.y)) { suena('derribar'); this.e.tendido.estado(P); return this.j.hecho('poste'); }
    if (this.activa === 'derribar') { const w = red.muroEn(m.x, m.y); if (w) { const mal = P.muro(w.i, 'derribar'); if (mal) return this.j.avisa(mal); this.e.verGuia(null); suena('derribar'); return this.j.hecho('derribar'); } const p = red.parcelaEn(m.x, m.y), t = red.tramoEn(m.x, m.y, 14, true); if (p && p.z !== ZONA.LIBRE) P.demolerParcela(p); else if (t) { P.demolerCalle(t); this.e.verGuia(null); } suena('derribar'); this.j.hecho('derribar'); }
    if (this.activa === 'calle' && this.opcion === 'peatonal') { const mal = P.peatonal(red.tramoEn(m.x, m.y, this.ancho)); if (mal) return this.j.avisa(mal); suena('zona'); return this.j.hecho('mejorar'); }
    if (this.activa === 'calle' && this.opcion === 'bici') { const mal = P.carril(red.tramoEn(m.x, m.y, this.ancho)); if (mal) return this.j.avisa(mal); suena('zona'); return this.j.hecho('mejorar'); }
    if (this.activa === 'calle') { const t = red.tramoEn(m.x, m.y, this.ancho); if (!t) return; if (t.tipo && !P.abierto(`calle${sube(t)}`)) return this.j.avisa(t.tipo === 3 ? 'Ya es lo más ancha posible' : `Se abre con ${pideLogro(quienAbre(`calle${sube(t)}`))}`); if (!P.mejorar(t, sube(t))) return this.j.avisa('No se puede: falta dinero, no es tu terreno o hay edificios pegados'); suena('calle'); this.j.hecho('mejorar'); }
    if (this.activa === 'bus') {
      const n = this.cruce(m);
      if (!n) return;
      const tipo = TRANSPORTE[this.opcion] ? this.opcion : 'bus', T = TRANSPORTE[tipo];
      if (!this.linea && P.lineas.filter((l) => (l.tipo ?? 'bus') === tipo).length >= T.max) return this.j.avisa(`Ya tienes ${T.max} líneas de ${T.nombre.toLowerCase()}: no caben más`);
      const l = this.linea ?? { paradas: [], buses: 3, ...(tipo === 'bus' ? {} : { tipo }) }, antes = P.dinero, mal = P.parada(l, n); if (mal) return this.j.avisa(mal);
      l.pagado = (l.pagado ?? 0) + antes - P.dinero; if (!this.linea) { this.linea = l; P.lineas.push(l); }
      suena('obra'); this.e.transportes.estado(P);
      this.j.hecho('bus');
    }
  }

  cerrarLinea() {
    const { P } = this.j;
    if (this.linea && this.linea.paradas.length < 2) { P.dinero += this.linea.pagado ?? 0; P.lineas = P.lineas.filter((l) => l !== this.linea); }
    if (this.linea) this.e.transportes.estado(P);
    this.linea = null;
  }
}
