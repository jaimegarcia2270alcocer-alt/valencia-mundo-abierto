// Tres formas de jugar los primeros años, sin pantalla. Se usa en las pruebas y también suelto: node pruebas/bilbao-robot.mjs
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { plano } from '../src/bilbao/simulacion/plano.js';
import * as J from '../src/bilbao/simulacion/partida.js';
import { EDIFICIOS as E, OBRAS as O } from '../src/bilbao/simulacion/catalogo.js';
import { ENCARGOS } from '../src/bilbao/simulacion/encargos.js';
import { SUCESOS } from '../src/bilbao/simulacion/sucesos.js';
let L; export const lugar = () => (L ??= plano(JSON.parse(readFileSync(new URL('../public/datos/bilbao.json', import.meta.url)))));

/** Pone una pieza en el primer sitio que valga; si solo falta calle, la abre. */
export function pon(P, k) {
  if (O[k]) { const s = O[k].sitio === 'linea' ? [k] : P.L[O[k].sitio].map((q) => q.id); for (const i of s) if (!J.impide(P, k, i)) return J.construir(P, k, i) || true; return false; }
  for (const p of P.L.solares.values()) if (p.t === E[k].t && P.calles.includes(p.calle) && !P.casas[p.id] && !J.impide(P, k, p.id)) return J.construir(P, k, p.id) || true;
  if (J.hay(P, 'calle') && P.din > J.precio(P, 'calle') + J.precio(P, k, 0)) for (const c of P.L.calles) if ((!E[k].en || E[k].en.includes(c.b)) && c.lados.includes(E[k].t ? 'g' : 'p') && !J.impide(P, 'calle', c.id)) { J.construir(P, 'calle', c.id); return true; }
  return false;
}
/** modo: 'listo' sigue los encargos; 'vago' casi no hace nada; 'loco' toca todo al azar. */
export function jugar(semilla, modo = 'listo', dias = J.FIN + 60) {
  const P = J.crear(lugar(), { semilla }), r = { hitos: [], sucesos: 0, min: Infinity, pausas: 0, ultimo: 0 }; let s = semilla * 97 + 3; const dado = () => { s = (Math.imul(s, 48271) >>> 0) % 2147483647; return s / 2147483647; };
  while (P.dia < dias) {
    if (P.decision) { r.sucesos++; const q = SUCESOS.find((x) => x.id === P.decision.id), n = q.op.length; let i = modo === 'loco' ? Math.floor(dado() * n) : 0; for (let v = 0; v < n && P.decision; v++) J.elegir(P, (i + v) % n); if (P.decision) throw new Error(`Sin salida: ${q.id}`); }
    J.pasarDia(P); if (r.enc !== P.enc) { r.enc = P.enc; r.hitos.push([P.enc, P.dia]); } r.min = Math.min(r.min, P.din); const obras = Object.values(P.casas).filter((c) => c.q > 0).length;
    if (modo === 'vago' ? P.dia % 45 : P.dia % 5) continue; const e = J.estado(P), m = ENCARGOS[P.enc];
    if (modo === 'loco') { const l = [...P.abre].filter((k) => E[k] || O[k]); if (dado() < 0.5) pon(P, l[Math.floor(dado() * l.length)]); if (dado() < 0.05) J.ajustar(P, ['arbitrio', 'consumos', 'jornal'][Math.floor(dado() * 3)], dado() < 0.5 ? -0.25 : 0.25); if (dado() < 0.02) { const c = Object.keys(P.casas); if (c.length) J.derribar(P, +c[Math.floor(dado() * c.length)]); } continue; }
    const cola = (k) => J.casas(P, k).some(([, c]) => c.q > 0); if (obras > J.cuadrillas(P)) continue;
    const quiere = [];
    if (m?.senal && !(E[m.senal] && J.cuantas(P, m.senal) && !['casa', 'villa'].includes(m.senal))) quiere.push(m.senal);
    if (e.agua < 0.95 && !cola('fuente')) quiere.push('fuente'); if (e.cortas && e.lleva < e.cortas * 4000 * e.plantilla * 0.8) quiere.push(P.lineas.tren?.n ? 'aereo' : 'cuadra');
    if (P.gente.obrera >= e.cabe.obrera * 0.8 && e.plantilla < 0.95 && (e.peones || P.enc === 3)) quiere.push('obrera'); if (P.gente.casco > e.cabe.casco * 0.85) quiere.push('casa'); if (e.plantilla > 0.8 && P.stock.mina < 9000) quiere.push('corta'); if (P.stock.muelle > 6000) quiere.push('cargadero');
    for (const k of ['taberna', 'lavadero', 'mercado', 'escuela', 'hospital']) if (e.pob > 150 && e.cub(k) < 0.7 && !cola(k)) quiere.push(k); if (P.gente.rica > e.cabe.rica * 0.8) quiere.push('villa');
    const ahorra = m?.senal && J.hay(P, m.senal) && !(E[m.senal] && J.cuantas(P, m.senal)) ? J.precio(P, m.senal, m.senal) : 0; for (const k of quiere) { if (!J.hay(P, k)) continue; if (ahorra && k !== m.senal && !(k === 'fuente' && e.agua < 0.7) && P.din - J.precio(P, k, 0) < ahorra * (ahorra > 20000 ? 1 : 0.35) && (ahorra > 20000 && P.export > 9000 ? P.cuentas?.total > 1500 : dado() < (e.plantilla < 0.8 || e.lleva < 2000 ? 0.4 : 0.8))) continue; if (pon(P, k)) break; }
    if (P.sospecha > 55 && P.din > 2500 && !ahorra && J.hay(P, 'viejo')) { const c = J.casas(P).find(([, q]) => q.q <= 0 && !q.viejo && E[q.k].cabe); if (c && P.din > 1500) J.envejecer(P, +c[0]); }
  }
  return Object.assign(r, { P, e: J.estado(P) });
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) for (const modo of ['listo', 'vago', 'loco']) for (let i = 1; i <= +(process.argv[2] ?? 3); i++) { const t = performance.now(), { P, e, hitos, sucesos, min } = jugar(i, modo); console.log(modo, i, 'encargo', P.enc, 'vecinos', e.pob, 'pesetas', Math.round(P.din), 'mín', Math.round(min), 't', Math.round(P.export), 'barcos', P.barcosIdos, 'ánimo', P.animo.toFixed(0), 'salud', P.salud.toFixed(0), 'sospecha', P.sospecha.toFixed(0), 'sucesos', sucesos, 'gacetas', P.ed.at(-1)?.n, 'encargos por año', hitos.map(([, d]) => (d / 360).toFixed(1)).join(' '), `${(performance.now() - t).toFixed(0)} ms`); }
