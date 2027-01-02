// Coches, camiones y autobuses que se ven circular. Donde miras hay tantos como dice la simulación para esa calle y esa hora.
import * as THREE from 'three';
import { chapa, COCHES, LARGO, modelo, pesado, vehiculo } from './vehiculos.js';
import { Sirenas } from './sirenas.js';
import { marea } from './horas.js';
import { Destinos } from './salidas.js';
import { TIPOS } from '../simulacion/red.js';
import { alto, cortado, pisar } from './pasos.js';
import { dentro, entra, hueco as huecoAnillo, libre, linea } from './anillo.js';
import { alturaEn } from '../simulacion/niveles.js';
import { capacidadDe, carga, flujo, rutaLinea } from '../simulacion/trafico.js';

const Q2 = new THREE.Quaternion(), EJE = new THREE.Vector3(0, 0, 1), azar = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); }, COLORES = ['#e9e4d6', '#d8d2c0', '#b63a2e', '#5b87a6', '#7f8f62', '#e0b04a', '#3f4a52', '#c9b48e'], M = 460;

export class Coches {
  constructor() {
    this.grupo = new THREE.Group();
    const mat = chapa();
    const crea = (s, n) => { const m = new THREE.InstancedMesh(s.malla(mat).geometry, mat, n); m.count = 0; m.frustumCulled = false; m.receiveShadow = true; m.setColorAt(0, new THREE.Color('#fff')); this.grupo.add(m); return m; };
    this.mallas = { camion: crea(vehiculo('camion'), 140), trailer: crea(vehiculo('trailer'), 90), reparto: crea(vehiculo('reparto'), 140), bus: crea(vehiculo('autobus'), 40) }; for (const k of COCHES) this.mallas[k] = crea(vehiculo(k), M); for (const k of ['ambulancia', 'bomberos', 'patrulla']) this.mallas[k] = crea(vehiculo(k), 12);
    this.sirenas = new Sirenas(); this.grupo.add(this.sirenas.grupo);
    this.destinos = new Destinos(); this.vivos = []; this.n = 0; this.tope = 300; // cuántos se ven a la vez: lo decide la calidad gráfica
  }

  /** Llena las calles que hay alrededor según lo cargadas que van y la hora: cada coche elige por dónde seguir como lo hace la gente de esa calle. */
  llenar(P, x, y, R, m, dt) {
    const { red } = P, G = red.cambio; this.falta = (this.falta ?? 0) - dt;
    const salto = !this.foco || this.foco.P !== P || Math.hypot(this.foco.x - x, this.foco.y - y) > R * 0.7 || this.foco.R / R > 1.8 || this.foco.R / R < 0.55;
    if (this.falta > 0 && !salto && this.foco.G === G) return;
    this.falta = 0.4; this.foco = { P, x, y, R, G }; const cerca = [], hay = new Map(), D = this.destinos.mirar(P); let suma = 0; this.anyo = P.anyo(); this.red = red;
    for (const t of red.tramos.values()) {
      if ((!t.tipo && !(t.flujo[2] > 2)) || t.peatonal) continue; const a = red.nodos.get(t.a), b = red.nodos.get(t.b), d = Math.max(0, Math.hypot((a.x + b.x) / 2 - x, (a.y + b.y) / 2 - y) - t.largo / 2); if (d > R) continue;
      const mueve = t.flujo[0] * Math.max(m.ida, m.vuelta) + t.flujo[1] * m.compra + t.flujo[2] * m.carga, q = Math.min(1.25, mueve / capacidadDe(t)), n = (t.largo / 9.5) * [1, 2, 3.4, 5, 2][t.tipo] * q * (0.35 + 0.4 * q); // un coche cada pocos metros si está a tope
      cerca.push([t, n, d]); suma += n;
    }
    const k = Math.min(1, (this.tope * 0.92) / Math.max(1, suma)); this.quiere = new Map(cerca.map(([t, n]) => [t.id, n * k]));
    this.vivos = this.vivos.filter((c) => { const t = red.tramos.get(c.t); if (!t || !this.quiere.has(c.t)) return false; hay.set(c.t, (hay.get(c.t) ?? 0) + 1); return true; });
    const llena = salto || this.vivos.length < suma * k * 0.35;
    for (const [t, n0, d] of cerca) {
      const n = n0 * k - (hay.get(t.id) ?? 0), cuantos = Math.floor(n) + (azar(this.n++) < n % 1 ? (n > 0 ? 1 : 0) : 0);
      if (!llena && d < R * 0.45) continue; // lo que tienes delante no aparece de la nada: llega por la calle
      for (let i = 0; i < Math.min(cuantos, llena ? 99 : 2) && this.vivos.length < this.tope; i++) { const c = { t: t.id, n: this.n++, nace: true }; this.nace(c, t, m); c.d = azar(c.n + 0.5) * t.largo; this.vivos.push(c); }
    }
    this.llegan(P, x, y, R, m);
  }

  /** Por la salida del mapa y por la puerta del puerto entran camiones de fuera, uno detrás de otro. */
  llegan(P, x, y, R, m) {
    for (const q of this.destinos.l) { const n = P.red.nodos.get(q.n); if (!n || this.vivos.length >= this.tope || Math.hypot(n.x - x, n.y - y) > R + 150 || azar(this.n++) > Math.min(0.45, 0.06 + q.peso / 500) * (0.5 + m.carga * 0.5)) continue; const t = P.red.tramos.get(n.tramos[0]); if (!t || t.peatonal) continue; if (!this.quiere.has(t.id)) this.quiere.set(t.id, 1); const c = { t: t.id, n: this.n++, nace: true, clase: 2, s: t.a === q.n ? 1 : -1, v: 7, d: 1, meta: q, entra: true }; c.grande = this.largo(c); if (!this.vivos.some((o) => o.t === c.t && o.s === c.s && o.d < 30)) this.vivos.push(c); } // espera a que se aparte el de delante
  }
  largo(c) { return azar(c.n + 0.83) < Math.max(0, Math.min(0.65, (this.anyo - 1966) / 24)); }

  nace(c, t, m) {
    const F = t.flujo, e = F[0] * (m.ida + m.vuelta), z = azar(c.n + 0.2) * (e + F[1] * m.compra + F[2] * m.carga); c.clase = z < e ? 0 : z < e + F[1] * m.compra ? 1 : 2;
    c.s = azar(c.n + 0.7) < 0.5 + 0.42 * this.lado(t, m) ? 1 : -1; c.v = 0; if (c.clase !== 2) return;
    c.meta = this.destinos.elige(azar(c.n + 0.41)); if (!c.meta) return; const A = c.meta.campo.get(t.a), B = c.meta.campo.get(t.b); if (A === undefined || B === undefined) { c.meta = null; return; } // la mitad va hacia su salida y la otra mitad viene de ella
    c.entra = azar(c.n + 0.61) < 0.5; c.s = A > B !== c.entra ? 1 : -1; c.grande = t.tipo > 0 && this.largo(c);
  }
  /** Metros desde el centro de la calle hasta el carril de ese coche. */
  al(c, t) { return TIPOS[t.tipo].medio * (c.lado ?? (t.tapada ? 0.8 : t.tipo > 1 && t.tipo < 4 ? (c.n % 2 ? 0.31 : 0.63) : 0.42)); }
  /** Hacia dónde empuja la hora: por la mañana al trabajo, por la tarde a casa. */
  lado(t, m) { return ((t.va ?? 0) * (m.ida - m.vuelta)) / Math.max(0.1, m.ida + m.vuelta); }

  /** La calle por la que sigue al llegar a un cruce. */
  sigue(red, c, t, n, m) {
    if (c.meta && !c.entra) { let k = Infinity, r = null; for (const id of n.tramos) { const o = red.tramos.get(id); if (o.peatonal) continue; const b = c.meta.campo.get(o.a === n.id ? o.b : o.a) ?? Infinity; if (b < k) { k = b; r = [o, o.a === n.id ? 1 : -1]; } } return n.id === c.meta.n || !r || k >= (c.meta.campo.get(n.id) ?? 0) ? null : r; } // directo a su salida, y allí se pierde de vista
    if (!c.meta && (this.quiere.get(t.id) ?? 0) < 0.3 && azar(this.n++) < 0.4) return null; // ya no toca: aparca
    let s = 0; const l = [];
    for (const id of n.tramos) { const o = red.tramos.get(id); if (id === t.id || (!o.tipo && !c.meta) || o.peatonal) continue; if (c.entra && c.meta && (c.meta.campo.get(o.a === n.id ? o.b : o.a) ?? 0) < (c.meta.campo.get(n.id) ?? 0)) continue; const al = o.a === n.id ? 1 : -1, w = (flujo(o) + 1) * (1 + 0.8 * al * this.lado(o, m)) * (o.alto && !t.alto ? 0.7 : 1); l.push([o, al, w]); s += w; }
    if (!l.length) return null;
    let z = azar(this.n++) * s; for (const [o, al, w] of l) if ((z -= w) <= 0) return [o, al]; return l.at(-1);
  }

  buses(P) {
    this.lineas = P.lineas.filter((l) => !l.tipo).map((l) => ({ c: rutaLinea(P, l), n: l.buses })).filter((l) => l.c.length > 1);
    this.autobuses = this.lineas.flatMap((l, k) => Array.from({ length: Math.min(8, l.n * 2) }, (_, i) => ({ camino: i % 2 ? [...l.c].reverse() : l.c, i: Math.floor((i / (l.n * 2)) * (l.c.length - 1)), d: 0, linea: k, vuelta: true, n: i })));
  }

  mover(P, dt, distancia, hora = null, x = 0, y = 0, reloj = 0, pasos = null) {
    this.grupo.visible = distancia < 2600;
    if (!this.grupo.visible) { this.sirenas.mirar(P, true); return; }
    const { red } = P, m = marea(hora), M4 = this.M4 ??= new THREE.Matrix4(), q = this.q ??= new THREE.Quaternion(), Y = this.Y ??= new THREE.Vector3(0, 1, 0), v = this.v ??= new THREE.Vector3(), e = this.e ??= new THREE.Vector3(), color = this.color ??= new THREE.Color(), cuenta = Object.fromEntries(Object.keys(this.mallas).map((k) => [k, 0])), anyo = P.anyo();
    this.llenar(P, x, y, Math.max(300, Math.min(1500, distancia * 1.25)), m, dt);
    const tam = Math.min(2.1, 1 + distancia / 1300); // desde lejos se agrandan un poco para que se vean
    const carril = (c, t) => (t.tapada || t.tipo < 2 || t.tipo === 4 ? 0 : c.n % 2);
    const pinta = (c, t, s, tipo) => { // s: 1 si va de a hacia b
      const M = this.mallas[tipo], k = cuenta[tipo]; if (k >= M.instanceMatrix.count) return null;
      const a = red.nodos.get(s > 0 ? t.a : t.b), b = red.nodos.get(s > 0 ? t.b : t.a), ux = (b.x - a.x) / t.largo, uy = (b.y - a.y) / t.largo, l = -(this.al(c, t) + (c.ap ?? 0) * 1);
      let X = a.x + ux * c.d - uy * l, Z = a.y + uy * c.d + ux * l, giro = Math.atan2(uy, ux);
      const g = dentro(c, t) && red.nodos.get(c.g.n); if (g) { const [x, y, h] = dentro(c, t); X = g.x + x; Z = g.y + y; giro = h; }
      else for (const n of [a, b]) if (n.c === 2 && n.tramos.length > 2) { // lo que no sigue el anillo (las sirenas) lo bordea
        const R = (red.radioRotonda(n) * 0.48 + red.isla(n) * 0.52), dx = X - n.x, dy = Z - n.y, d = Math.hypot(dx, dy) || 1;
        if (d < R) { X = n.x + (dx / d) * R; Z = n.y + (dy / d) * R; giro = Math.atan2(dx, -dy); }
      }
      if (c.n !== undefined && c.d !== undefined && dt < 0.5) { // al doblar una esquina nadie salta: el volante gira poco a poco
        if (c.tv !== undefined && c.tv !== t.id && Math.hypot(c.px - X, c.pz - Z) < 16) { c.ex = c.px - X; c.ez = c.pz - Z; } c.tv = t.id;
        if (c.ex || c.ez) { const k = Math.exp(-dt * Math.max(1.5, (c.v || 6) * 0.45)); c.ex *= k; c.ez *= k; if (Math.abs(c.ex) + Math.abs(c.ez) < 0.05) c.ex = c.ez = 0; X += c.ex; Z += c.ez; }
        c.px = X; c.pz = Z; if (c.gi !== undefined) { const e = Math.atan2(Math.sin(giro - c.gi), Math.cos(giro - c.gi)); giro = c.gi + e * Math.min(1, dt * 7); } c.gi = giro;
      }
      let z = 0, cae = 0; if (t.alto) { const p = s > 0 ? c.d : t.largo - c.d; z = alturaEn(t.perfil, p); cae = Math.atan((alturaEn(t.perfil, p + 2) - alturaEn(t.perfil, p - 2)) / 4) * s; }
      v.set(X, z + 0.28, -Z); q.setFromAxisAngle(Y, giro); if (cae) q.multiply(Q2.setFromAxisAngle(EJE, cae));
      M.setMatrixAt(k, M4.compose(v, q, e.setScalar(tam))); M.setColorAt(k, color.set(c.color ?? (tipo === 'bus' ? '#c0392b' : COLORES[c.n % COLORES.length]))); cuenta[tipo]++; return { x: X, y: -Z, z, g: giro };
    };
    // en fila: cada coche mira al de delante y al semáforo
    const filas = this.filas ??= new Map(); filas.clear();
    for (const c of this.vivos) { const t = red.tramos.get(c.t); if (!t) continue; const k = c.t * 4 + (c.s > 0 ? 2 : 0) + carril(c, t), f = filas.get(k); if (f) f.push(c); else filas.set(k, [c]); }
    const anillos = this.anillos ??= new Map(); anillos.clear(); for (const c of [...this.vivos, ...(this.autobuses ?? [])]) if (c.g) { const l = anillos.get(c.g.n); if (l) l.push(c); else anillos.set(c.g.n, [c]); }
    const verde = reloj % 12 < 6, fuera = this.fuera ??= new Set(); fuera.clear();
    for (const f of filas.values()) {
      const t = red.tramos.get(f[0].t), s = f[0].s, fin = red.nodos.get(s > 0 ? t.b : t.a); f.sort((a, b) => b.d - a.d);
      const pasa = !(pasos && cortado(pasos, t, fin.id)) && (fin.c !== 1 || fin.tramos.length < 3 || (fin.tramos.indexOf(t.id) % 2 === 0) === verde), para = t.largo - TIPOS[t.tipo].medio - 7, lento = 1 + 2.2 * Math.max(0, carga(t) * (0.35 + 0.9 * m.coches) - 0.55) ** 2; let hueco = Infinity, antes = 0;
      const ini = linea(red, t, s, this.al(f[0], t), false), raya = linea(red, t, s, this.al(f[0], t), true), cede = raya < t.largo && !libre(red, anillos, fin, t, s, this.al(f[0], t)), largoUtil = Math.min(t.largo, raya);
      for (const c of f) {
        c.m = c.grande ? 'trailer' : c.clase === 2 ? pesado(azar(c.n + 0.31), anyo) : modelo(azar(c.n + 0.31), anyo); const largo = LARGO[c.m], sitio = ((largo + antes) / 2 + 1.1) * tam; antes = largo; let ir = Math.max(1.6, (TIPOS[t.tipo].velocidad * (t.peatonal ? 0.35 : 1.35)) / lento), tope = hueco - sitio;
        if (c.nace) { c.nace = false; if (c.d > tope) c.d = tope; if (c.d < 0) { fuera.add(c); continue; } } // nadie aparece encima de otro
        if (!pasa && c.d <= para + 1) tope = Math.min(tope, para); if (cede && c.d <= raya) tope = Math.min(tope, raya - 2.6); if (c.g) { if (c.d >= c.g.d1) c.g = null; else { ir = Math.min(ir, 6.5); tope = Math.min(tope, c.d + huecoAnillo(anillos, c) - sitio); } } else if (c.d < ini) c.d = ini;
        if (pasos && t.pasos) tope = Math.min(tope, alto(pasos, t, s, c.d, hueco - sitio));
        const sale = this.sirenas.l.length && this.sirenas.aparta(t.id, s, c.d) ? 1 : 0; if (sale || c.ap) { c.ap = Math.max(0, Math.min(1, (c.ap ?? 0) + (sale ? 1.6 : -0.7) * dt)); ir *= 1 - 0.75 * c.ap; } ir = Math.min(ir, Math.max(0, (tope - c.d) * 1.4)); c.v += Math.max(-9 * dt, Math.min(3.5 * dt, ir - c.v)); if (ir < 0.05) c.v = 0; c.d += c.v * dt; hueco = Math.min(c.d, largoUtil); if (pasos && t.pasos) pisar(pasos, t, s, c.d);
        if (c.d < largoUtil) continue;
        const o = this.sigue(red, c, t, fin, m); if (!o) { fuera.add(c); continue; } const giro = raya < t.largo && entra(red, c, fin, t, s, this.al(c, t), o[0], o[1], this.al(c, o[0])); c.d = giro ? giro + c.d - raya : Math.min(c.d - t.largo, o[0].largo * 0.9); c.t = o[0].id; c.s = o[1]; if (giro) { const l = anillos.get(fin.id); if (l) l.push(c); else anillos.set(fin.id, [c]); }
      }
    }
    if (fuera.size) this.vivos = this.vivos.filter((c) => !fuera.has(c));
    for (const c of this.vivos) pinta(c, red.tramos.get(c.t), c.s, c.m ?? 'berlina');
    for (const b of this.autobuses ?? []) this.bus(red, b, dt, pinta, pasos);
    this.sirenas.mover(P, dt, pinta, tam, reloj, this.alto, distancia);
    for (const [k, M] of Object.entries(this.mallas)) { M.count = cuenta[k]; for (const a of [M.instanceMatrix, M.instanceColor]) if (a && M.count) { a.clearUpdateRanges(); a.addUpdateRange(0, M.count * a.itemSize); a.needsUpdate = true; } }
  }

  /** Los autobuses sí siguen su línea, de punta a punta y vuelta. */
  bus(red, c, dt, pinta, pasos) {
    for (let i = 0; i < 6; i++) {
      const a = red.nodos.get(c.camino[c.i]), b = red.nodos.get(c.camino[c.i + 1]), t = a && b && red.tramos.get(a.tramos.find((k) => b.tramos.includes(k) && !red.tramos.get(k).alto) ?? a.tramos.find((k) => b.tramos.includes(k)));
      if (!t) { if (!a || c.camino.length < 2) return; c.camino = [...c.camino].reverse(); c.i = 0; c.d = 0; continue; }
      const s = t.a === a.id ? 1 : -1; const via = t.largo - TIPOS[t.tipo].medio - 9; if (pasos && cortado(pasos, t, b.id) && c.d > via && c.d < via + 3) dt = 0; if (pasos && t.pasos && c.d + 5 > alto(pasos, t, s, c.d + 5) - 0.5) dt = 0;
      c.d += Math.max(1.6, (TIPOS[t.tipo].velocidad * (t.peatonal ? 0.35 : 1.2)) / (1 + 2.2 * Math.max(0, carga(t) - 0.55) ** 2)) * dt; dt = 0;
      if (c.g && c.d >= c.g.d1) c.g = null; const sig = red.nodos.get(c.camino[c.i + 2]), raya = sig ? linea(red, t, s, this.al(c, t), true) : t.largo;
      if (raya < t.largo && c.d >= raya) { const q = red.tramos.get(b.tramos.find((k) => sig.tramos.includes(k))), d = q && q !== t && entra(red, c, b, t, s, this.al(c, t), q, q.a === b.id ? 1 : -1, this.al(c, q)); if (d) { c.d = d + c.d - raya; c.i++; continue; } }
      if (c.d >= t.largo) { c.d -= t.largo; c.i++; c.g = null; continue; }
      return pinta(c, t, t.a === a.id ? 1 : -1, 'bus');
    }
  }
}
