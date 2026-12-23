// La red eléctrica nacional pasa lejos: hay que llevar postes hasta ella por terreno propio. Después se compra lo que falta y se vende lo que sobra.
import { ZONA } from './red.js';

export const LINEA = { x: -4830, y: -760 }, VANO = 330, PRECIO_POSTE = 85, PRECIO_CABLE = 0.16;
export const nuevoTendido = () => ({ postes: {}, cables: [], sig: 1 });
const d2 = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

/** Todo lo que puede sujetar un cable: la línea nacional, los postes y las subestaciones de enlace. */
export function apoyos(P) {
  const l = [{ id: 'O', ...LINEA }]; for (const [id, [x, y]] of Object.entries(P.tendido.postes)) l.push({ id, x, y });
  for (const p of P.red.parcelas.values()) if (p.sv === 'enlace') l.push({ id: `s${p.id}`, x: p.x, y: p.y });
  return l;
}
function grupo(P, desde) { const v = new Set([desde]), cola = [desde]; while (cola.length) { const a = cola.pop(); for (const [x, y] of P.tendido.cables) { const o = x === a ? y : y === a ? x : null; if (o && !v.has(o)) { v.add(o); cola.push(o); } } } return v; }
/** Parcelas de enlace que ya tocan la red nacional. */
export const enchufadas = (P) => { const g = grupo(P, 'O'); return [...P.red.parcelas.values()].filter((p) => p.sv === 'enlace' && p.n && g.has(`s${p.id}`)); };
export const potencia = (P) => (P.ciencia.hechas.includes('alta') ? 60000 : 6000) * (1 + 0.5 * P.mod('tendido', 0));
/** Lo que se paga por cada kW al mes, en miles de pesetas. Sube con la crisis del petróleo y con la de 2022. */
export const precioLuz = (P) => { const y = P.anyo(); return 0.032 * (y < 1973 ? 1 : y < 1982 ? 1.35 : y < 1998 ? 1.15 : y < 2008 ? 1.05 : y < 2021 ? 1.25 : y < 2024 ? 1.9 : 1.3) * (1 + 0.08 * Math.sin(P.luna() * 0.7)); };
export const RECARGO = 1.7; // comprar sale más caro que vender

function motivoPoste(P, x, y) {
  const { red } = P; if (!red.esMio(x, y)) return 'Ese terreno no es tuyo: cómpralo en Terreno';
  const v = red.que(x, y); if (v && v !== 3 && v !== 8) return v === 2 ? 'Ahí hay una calle' : 'Ahí no se puede poner un poste';
  const p = red.parcelaEn(x, y); return p && p.z && p.z !== ZONA.HUERTA ? 'Ahí hay un edificio' : '';
}

/** Lo que cuesta llevar el cable desde el apoyo más cercano hasta donde se toca. Pone los postes intermedios que hagan falta. */
export function estudiarCable(P, x, y) {
  const l = apoyos(P), m = { x, y }, b = l.filter((q) => d2(q, m) < 55).sort((p, q) => d2(p, m) - d2(q, m))[0], suyo = b ? grupo(P, b.id) : new Set(), a = l.filter((q) => !suyo.has(q.id)).sort((p, q) => d2(p, b ?? m) - d2(q, b ?? m))[0], r = { ok: false, motivo: '', postes: [], coste: 0 };
  if (!a) return { ...r, motivo: 'Eso ya está unido' }; const fin = b ?? m, D = d2(a, fin); if (D < 25) return { ...r, motivo: 'Demasiado cerca de otro poste' };
  const n = Math.ceil(D / VANO), nuevos = [];
  for (let i = 1; i <= n; i++) {
    if (i === n && b) break; const px = a.x + ((fin.x - a.x) * i) / n, py = a.y + ((fin.y - a.y) * i) / n; let bien = null, no = '';
    for (const [u, v] of [[0, 0], [14, 0], [-14, 0], [0, 14], [0, -14], [28, 0], [-28, 0], [0, 28], [0, -28]]) { const q = motivoPoste(P, px + u, py + v); if (!q) { bien = { x: Math.round(px + u), y: Math.round(py + v) }; break; } no ||= q; }
    if (!bien) { r.motivo ||= no; r.postes.push({ x: px, y: py, mal: true }); } else { nuevos.push(bien); r.postes.push(bien); }
  }
  Object.assign(r, { a, b, nuevos, largo: D, coste: Math.round(nuevos.length * PRECIO_POSTE + D * PRECIO_CABLE) }); if (!r.motivo && r.coste > P.dinero) r.motivo = 'No hay dinero'; r.ok = !r.motivo; return r;
}

export function tender(P, x, y) {
  const e = estudiarCable(P, x, y); if (!e.ok) return e; const T = P.tendido; let de = e.a.id;
  for (const q of e.nuevos) { const id = String(T.sig++); T.postes[id] = [q.x, q.y]; T.cables.push([de, id]); de = id; } if (e.b) T.cables.push([de, e.b.id]);
  P.dinero -= e.coste; const antes = P.enchufada; P.calcularBarrios(); if (P.enchufada && !antes) { P.noticia('La Zona se enchufa a España', 'Desde hoy la luz que falte vendrá de fuera, y la que sobre se venderá. En el pueblo de al lado preguntan por qué ahora vamos nosotros más altos en la factura.', 'empresa', 8); P.nota = 'Conectados a la red nacional: la luz que falte se compra y la que sobre se vende.'; }
  return e;
}
export function quitarPoste(P, x, y, solo = false) {
  const T = P.tendido, id = Object.keys(T.postes).find((k) => Math.hypot(T.postes[k][0] - x, T.postes[k][1] - y) < 22); if (!id || solo) return !!id;
  delete T.postes[id]; T.cables = T.cables.filter(([a, b]) => a !== id && b !== id); P.calcularBarrios(); return true;
}

/** Reparte la luz de fuera entre las redes de calles enchufadas y vende lo que sobra. */
export function repartirLuz(P, redes) {
  P.fuera = { compra: 0, vende: 0 }; const l = [...new Set(enchufadas(P).map((p) => redes[P.red.tramos.get(p.t)?.red]).filter(Boolean))]; P.enchufada = l.length > 0; let cabe = potencia(P);
  for (const r of l) {
    const falta = Math.max(0, r.luz.pide - r.luz.da), trae = Math.min(cabe, falta), reserva = Math.min(cabe - trae, Math.max(0, r.luz.pide * 1.12 + 60 - r.luz.da - trae)); // la reserva deja sitio para crecer y no se paga hasta que se usa
    const sobra = Math.max(0, r.luz.da - r.luz.pide), sale = Math.min(cabe - trae - reserva, sobra); r.luz.da += trae + reserva; P.fuera.compra += trae; P.fuera.vende += sale; cabe -= trae + sale;
  }
}
