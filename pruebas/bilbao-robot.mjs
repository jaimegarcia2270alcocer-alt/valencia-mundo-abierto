// Varias formas de jugar hasta el final, sin pantalla. Se usa en las pruebas y también suelto: node pruebas/bilbao-robot.mjs 3 [modo]
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { plano } from '../src/bilbao/simulacion/plano.js';
import * as J from '../src/bilbao/simulacion/partida.js';
import * as Q from '../src/bilbao/simulacion/privado.js';
import * as N from '../src/bilbao/simulacion/pais.js';
import * as M from '../src/bilbao/simulacion/mundo.js';
import * as CON from '../src/bilbao/simulacion/concejo.js';
import * as GRU from '../src/bilbao/simulacion/grupos.js';
import { LEYES } from '../src/bilbao/simulacion/acuerdos.js';
import * as URG from '../src/bilbao/simulacion/urgencias.js';
import * as ORD from '../src/bilbao/simulacion/ordenanzas.js';
import * as TRA from '../src/bilbao/simulacion/trabajo.js';
import * as COR from '../src/bilbao/simulacion/correo.js';
import * as SER from '../src/bilbao/simulacion/orden.js';
import * as TEC from '../src/bilbao/simulacion/tecnica.js';
import * as RIA from '../src/bilbao/simulacion/riada.js';
import * as LIN from '../src/bilbao/simulacion/transporte.js';
import * as EST from '../src/bilbao/simulacion/estatus.js';
import * as ORO from '../src/bilbao/simulacion/oro.js';
import { digno, peso } from '../src/bilbao/simulacion/economia.js';
import { EDIFICIOS as E, OBRAS as O } from '../src/bilbao/simulacion/catalogo.js';
let L; export const lugar = () => (L ??= plano(JSON.parse(readFileSync(new URL('../public/datos/bilbao.json', import.meta.url)))));

/** Pone una pieza en el primer sitio que valga; si solo falta calle, la abre. */
export function pon(P, k) {
  if (O[k]) { const s = O[k].sitio === 'linea' ? [k] : P.L[O[k].sitio].map((q) => q.id); for (const i of s) if (!J.impide(P, k, i)) return J.construir(P, k, i) || true; return false; }
  for (const p of P.L.solares.values()) if (p.t === E[k].t && P.calles.includes(p.calle) && !P.casas[p.id] && !J.impide(P, k, p.id)) return J.construir(P, k, p.id) || true;
  if (J.hay(P, 'calle') && !(E[k].uno && J.casas(P, k).length) && P.din > J.precio(P, 'calle') + J.precio(P, k, 0)) for (const c of P.L.calles) if ((!E[k].en || E[k].en.includes(c.b)) && c.lados?.includes(E[k].t ? 'g' : 'p') && !J.impide(P, 'calle', c.id)) { J.construir(P, 'calle', c.id); return true; }
  if (E[k] && !(E[k].uno && J.casas(P, k).length)) for (const p of P.L.solares.values()) if (P.casas[p.id] && J.expropia(P, k, p.id) && !J.impide(P, k, p.id)) return J.construir(P, k, p.id) || true;
  return false;
}
const mejoras = (P) => Object.values(P.casas).filter((c) => c.m || c.mq > 0).length;
/** Qué hace cada uno. listo: un poco de todo. mina: sacar mineral, pagar poco y no gastar en nada más. america y europa: como el listo, pero con los barcos y las cartas a un solo lado. vago: casi nada. loco: al azar. */
export const MODOS = { listo: { zonas: ['europa', 'sur', 'norte'] }, america: { zonas: ['sur', 'norte'] }, europa: { zonas: ['europa'] }, mina: { mina: 1, zonas: [] }, vago: { zonas: [] }, loco: { zonas: [] } };
export function jugar(semilla, modo = 'listo', dias = J.FIN + 60, { P = J.crear(lugar(), { semilla }) } = {}) {
  const C = MODOS[modo], r = { hitos: [], sucesos: 0, min: Infinity, max: 0, muertos: 0, ultimo: 0, caja: [] }; let s = semilla * 97 + 3, toca = P.dia; const dado = () => { s = (Math.imul(s, 48271) >>> 0) % 2147483647; return s / 2147483647; }, uno = (l) => l[Math.floor(dado() * l.length)];
  while (P.dia < dias) {
    if (P.decision) { r.sucesos++; toca = P.dia; const op = J.suceso(P).op, n = op.length; let i = modo === 'loco' ? Math.floor(dado() * n) : C.mina ? n - 1 : 0; const id = P.decision.id; for (let v = 0; v < n && P.decision; v++) J.elegir(P, (i + v) % n); if (P.decision) throw new Error(`Sin salida: ${id}`); }
    J.pasarDia(P); if (r.enc !== P.enc) { r.enc = P.enc; r.hitos.push([P.enc, P.dia]); } r.min = Math.min(r.min, P.din); r.max = Math.max(r.max, P.din); if (P.dia % 360 === 0) r.caja.push(Math.round(P.din / 1000));
    const firma = () => `${Object.keys(P.casas).length} ${P.calles.length} ${P.mundo.cartas.length} ${P.mundo.rutas.length} ${P.dip} ${P.enc} ${mejoras(P)} ${Object.values(P.comarcas).reduce((t, c) => t + c.q, 0) > 0} ${Object.keys(P.lineas).length} ${!!P.peticion} ${P.mundo.viaje?.dia ?? 0} ${P.m.contestadas ?? 0}`, antes = firma(); if (modo === 'vago' ? !(P.dia % 45) : !(P.dia % 5)) actua(P, modo, C, dado, uno); if (firma() !== antes) toca = P.dia; if (P.dia - toca > r.muertos) { r.muertos = P.dia - toca; r.hueco = [toca, P.dia]; }
  }
  return Object.assign(r, { P, e: J.estado(P) });
}
function actua(P, modo, C, dado, uno) {
  if (modo !== 'vago' && dado() < 0.12) servicios(P, modo, dado, uno);
  for (const q of COR.buzon(P)) if (dado() < 0.12) COR.contestar(P, q.n, modo === 'mina' ? 1 : dado() < 0.6 ? 0 : 1);
  if (P.gr && modo !== 'vago' && dado() < 0.1) { // leyes: atiende peticiones, prueba otras y negocia las que van justas
    const g = P.gr, d = g.pide; const pago = (id, v) => modo === 'loco' || LEYES.find((n) => n.id === id).op[v][3] * J.poblacion(P) * J.caroDe(P) < Math.max(0, P.cuentas?.total ?? 0) * 0.4; if (!g.ley) { if (d && pago(d.id, d.v) && dado() < 0.7) GRU.proponer(P, d.id, d.v); else if (dado() < 0.25) { const n = uno(LEYES), v = Math.floor(dado() * 3); if (pago(n.id, v)) GRU.proponer(P, n.id, v); } }
    else { const R = GRU.recuento(P, g.ley.id, g.ley.v, g.ley.x); if (R.si < 54) { const k = uno(R.r.filter((z) => z.w))?.k; if (modo === 'loco' && dado() < 0.3) GRU.retirar(P); else if (dado() < 0.2) GRU.prometer(P, k); else GRU.hablar(P, k); } }
  }
  if (modo !== 'vago' && dado() < 0.05) { const c = uno(CON.cargos(P)); if (!P.concejo?.[c] || modo === 'loco') CON.nombrar(P, uno(CON.opciones(P, c)) ?? `${c}:0:0`); if (modo === 'loco' && dado() < 0.3) CON.cesar(P, c); }
  if (modo !== 'vago' && ORD.abiertoN(P) && dado() < 0.03) { const b = uno(P.barrios), l = ORD.posibles(P, b); if (modo === 'loco' || ORD.puestas(P, b).length < 2) ORD.norma(P, b, uno(l)); }
  if (P.ur && !C.mina && modo !== 'vago' && P.din > 12000 && dado() < 0.04 && !J.casas(P, 'bombas').some(([, c]) => c.q > 0)) { const q = Object.entries(URG.cobertura(P, 'fuego').barrios).filter(([, x]) => x.si < 0.6).sort((a, b) => b[1].n - a[1].n)[0]; if (q) for (const p of P.L.solares.values()) if (p.b === q[0] && !J.impide(P, 'bombas', p.id)) { J.construir(P, 'bombas', p.id); break; } }
  for (const k of TRA.vivas(P)) if (modo !== 'mina' && modo !== 'vago' && P.soc[k].humor < 38 && P.din > 20000 && dado() < 0.1) TRA.tratar(P, k, uno(['pacto', 'pacto', 'casa', 'caja']));
  if (P.est && modo !== 'vago' && dado() < 0.06) { const k = uno(Object.keys(EST.GESTOS)); if (EST.costeGesto(P, k) < P.din * 0.1 || modo === 'loco') EST.gesto(P, k); EST.tratado(P, uno(Object.keys(EST.VECES))); if (modo === 'loco' && dado() < 0.1) { EST.consulta(P, uno(['libre', 'francia', 'asociada', 'autonoma'])); EST.moneda(P); } }
  const e = J.estado(P), A = J.activos(P), obras = Object.values(P.casas).filter((c) => (c.q > 0 || c.mq > 0) && !c.priv).length;
  if (modo === 'loco') { const l = P.abre.filter((k) => E[k] || O[k]); if (dado() < 0.5) pon(P, uno(l)); if (dado() < 0.05) J.ajustar(P, uno(['arbitrio', 'consumos', 'jornal']), dado() < 0.5 ? -0.25 : 0.25); const c = Object.keys(P.casas); if (dado() < 0.02 && c.length) J.derribar(P, +uno(c)); if (dado() < 0.1 && c.length) J.mejorar(P, +uno(c));
    if (P.peticion && dado() < 0.1) Q.responder(P, uno(['ceder', 'parte', 'no'])); if (dado() < 0.02) N.ayudar(P, uno(Object.keys(N.COMARCAS))); if (dado() < 0.02) N.gestionar(P, uno(Object.keys(N.GESTIONES))); if (dado() < 0.02) uno([N.campana, N.prestar, N.rescatar, J.comprarBarco, J.venderBarco])(P); if (dado() < 0.1) uno([ORO.comprar, ORO.vender, ORO.ampliar])(P); const a = M.abiertas(P); if (a.length && dado() < 0.05) { const k = uno(a), t = uno(Object.keys(M.ACCIONES)); M.escribir(P, k, t, t === 'regalo' ? uno(Object.keys(M.REGALOS)) : uno(Object.keys(M.TONOS))); } if (a.length && dado() < 0.02) M.abrirRuta(P, uno(a), uno(['mineral', 'hierro', 'vino', 'gente'])); if (P.mundo.rutas.length && dado() < 0.02) M.tocarRuta(P, uno(P.mundo.rutas).k, uno(['mas', 'menos', 'seguro'])); if (a.length && dado() < 0.02) M.enviar(P, uno(a), [uno(Object.keys(M.EQUIPOS))]); return; }
  if (P.peticion && P.dia - P.peticion.dia > 20) Q.responder(P, C.mina ? 'no' : modo === 'vago' ? 'ceder' : P.din > 60000 ? 'parte' : 'ceder');
  if (!C.mina && modo !== 'vago') { if (P.tasas.jornal < digno(P) - 0.2) J.ajustar(P, 'jornal', 0.25); const c = P.cuentas; if (c && P.enc > 10 && c.total < -c.gastos * 0.1 && P.din < 60000 && P.tasas.consumos < 1.75) J.ajustar(P, 'consumos', 0.25); else if (P.din > 400000 && P.tasas.consumos > 1) J.ajustar(P, 'consumos', -0.25); } else if (C.mina && P.tasas.consumos < 1.5) J.ajustar(P, 'consumos', 0.25);
  const ahorra = A.map((m) => (m.senal && J.hay(P, m.senal) && !(E[m.senal] && J.casas(P, m.senal).length && ['iglesia', 'fuente', 'escuela'].includes(m.senal)) && !(O[m.senal] && O[m.senal].sitio === 'linea' && P.lineas[m.senal]) ? J.precio(P, m.senal, O[m.senal]?.sitio === 'linea' ? m.senal : 0) : 0)).reduce((a, b) => Math.max(a, b), 0);
  const cola = (k) => J.casas(P, k).some(([, c]) => c.q > 0), libre = P.din - (ahorra > 20000 ? ahorra : 0); if (obras > J.cuadrillas(P)) return; const quiere = [];
  for (const m of A) { if (m.va(P) >= m.n) continue; if (C.mina && ['miradores', 'arenal', 'capital', 'teatro', 'comarca', 'puentev', 'tranvia', 'gestion', 'cartas', 'ruta', 'amigos'].includes(m.id)) continue; if (m.senal && !(E[m.senal] && cola(m.senal))) quiere.push(m.senal); }
  if (e.agua < 0.95 && !cola('fuente')) quiere.push('fuente'); if (e.cortas && e.lleva < e.cortas * 4000 * e.plantilla * 0.8) quiere.push(P.lineas.tren?.n ? 'aereo' : 'cuadra');
  const manos = P.gente.obrera >= e.cabe.obrera * 0.8 && e.plantilla < 0.95 && (e.peones || P.enc === 3); if (manos) quiere.push(...(C.mina && J.hay(P, 'barracon') ? ['barracon'] : J.hay(P, 'bloque') ? ['bloque', 'obrera', 'pisos'] : ['obrera'])); if (P.gente.casco > e.cabe.casco * 0.85) quiere.push(...(J.hay(P, 'torre') ? ['torre'] : []), ...(J.hay(P, 'pisos') ? ['pisos'] : []), 'casa', 'ensanche'); if (e.plantilla > 0.8 && P.stock.mina < 9000) quiere.push('corta'); if (P.stock.muelle > 6000) quiere.push('cargadero');
  if (!C.mina) { for (const k of ['taberna', 'lavadero', 'mercado', 'escuela', 'hospital', ...(J.hay(P, 'parque') ? ['parque'] : [])]) if (e.pob > 150 && e.cub(k) < 0.7 && !cola(k)) quiere.push(k); if (P.gente.rica > e.cabe.rica * 0.8) quiere.push('villa'); if (libre > 60000 && P.tasas.jornal && e.plantilla > 0.7) quiere.push('horno', 'taller', 'banco', 'aceria', 'astillero', 'estacion', 'naviera'); if (e.paro > 0.04 || libre > 200000) quiere.push(...['tecno', 'oficinas', 'refineria', 'aero', 'depura', 'metro', 'guggen', 'salve', 'universidad'].filter((k) => J.hay(P, k))); }
  const pide = A.some((m) => ['miradores', 'nueva', 'hospital'].includes(m.id)); let hizo = 0; if (pide && !C.mina && modo !== 'vago') { const q = J.casas(P).filter(([id, c]) => !J.impideMejora(P, id) && (A.some((m) => m.id === 'miradores') || (A.some((m) => m.id === 'nueva') && c.k === 'ayuntamiento') || (A.some((m) => m.id === 'hospital') && c.k === 'hospital'))).sort((a, b) => J.precioMejora(P, a[0]) - J.precioMejora(P, b[0]))[0]; if (q) { J.mejorar(P, q[0]); return; } }
  for (const k of quiere) { if (!J.hay(P, k)) continue; const s = A.some((m) => m.senal === k); if (ahorra > 0 && !s && !(k === 'fuente' && e.agua < 0.7) && P.din - J.precio(P, k, 0) < ahorra * (ahorra > 20000 ? 1 : 0.35) && dado() < (ahorra > 20000 ? 0.99 : 0.5)) continue; if (pon(P, k)) { hizo = 1; break; } }
  if (C.mina || modo === 'vago') return; const viejas = J.casas(P).filter(([, q]) => q.q <= 0 && !q.viejo && E[q.k].cabe); if (P.sospecha > 50 && P.din > 2500 && J.hay(P, 'viejo') && viejas.length) J.envejecer(P, +viejas[0][0]);
  if (!hizo && J.hay(P, 'mejoras') && libre > 9000 && dado() < 0.5) { const l = J.casas(P).filter(([id]) => !J.impideMejora(P, id)); const q = l.find(([, c]) => A.some((m) => (m.id === 'hospital' && c.k === 'hospital') || (m.id === 'nueva' && c.k === 'ayuntamiento'))) ?? l.find(([, c]) => c.k === 'barracon') ?? (l.length ? uno(l) : null); if (q && J.precioMejora(P, q[0]) < P.din * 0.6) J.mejorar(P, q[0]); }
  if (J.hay(P, 'madrid') && libre > 20000 && dado() < 0.12) { if (P.dip < N.topeDip(P) && N.costeDiputado(P) < P.din * 0.4) N.campana(P); const l = Object.keys(N.COMARCAS).filter((k) => !N.impideComarca(P, k) && N.costeComarca(P, k) < P.din * 0.4); if (l.length) N.ayudar(P, uno(l)); const g = Object.keys(N.GESTIONES).filter((k) => !N.impideGestion(P, k)); if (g.length) N.gestionar(P, uno(g)); if (P.din > 250000 && dado() < 0.4) N.prestar(P); }
  if (A.some((m) => m.id === 'mando') && !P.dip) N.campana(P);
  if (ORO.abierto(P) && P.dia > J.cuando(1908, 1)) { const O = ORO.oro(P), l = ORO.lote(P) * ORO.precioOro(P); if (O.caja < 2 && ORO.costeCamara(P) < libre * 0.5) ORO.ampliar(P); if (O.caja && l < libre * 0.35 && dado() < 0.1) ORO.comprar(P); ORO.cobrar(P, P.din > 60000 ? 0.25 : 0); }
  for (const [id, k] of [['obreras', 'obrera'], ['oficios', 'escuela']]) if (A.some((m) => m.id === id) && libre > 15000) { const q = J.casas(P, k).find(([i]) => !J.impideMejora(P, i)); if (q) { J.mejorar(P, q[0]); return; } }
  const mias = M.abiertas(P).filter((k) => C.zonas.includes(M.CIUDADES[k].zona) || !P.abre.includes('america')); if (!mias.length) return;
  if (dado() < 0.07) { const k = uno(mias), f = M.ficha(P, k), t = f.conf > 63 && f.conv <= P.dia ? 'convenio' : f.conf > 40 && !f.ag && P.din > 30000 ? 'agente' : dado() < 0.5 && P.din > 8000 ? 'regalo' : 'carta'; M.escribir(P, k, t, t === 'regalo' ? M.CIUDADES[k].gusta.find((g) => M.REGALOS[g].p < P.din / 9) ?? 'queso' : { seco: 'comercial', practico: 'comercial', cordial: 'guasa', distraido: 'guasa' }[M.CIUDADES[k].car] ?? 'amable'); }
  if (J.topeFlota(P) > P.flota.n && J.precioBarco(P) < libre * 0.4) J.comprarBarco(P); if (M.libres(P) > 0 && dado() < 0.2) { const k = uno(mias), R = P.mundo.rutas.find((q) => q.k === k); if (R) R.n < 3 && M.tocarRuta(P, k, 'mas'); else M.abrirRuta(P, k, uno(M.idas(k))); if (P.mundo.rutas.length) P.m.rutas = 1; }
  if (P.abre.includes('delegaciones') && !P.mundo.viaje && P.din > 20000 && dado() < 0.1) { const k = uno(mias), l = Object.entries(M.EQUIPOS).sort((a, b) => b[1].a[M.CIUDADES[k].zona] - (P.mundo.cansa[b[0]] ?? 0) * 0.1 - a[1].a[M.CIUDADES[k].zona] + (P.mundo.cansa[a[0]] ?? 0) * 0.1).slice(0, 2).map(([n]) => n); M.enviar(P, k, l); }
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) for (const modo of process.argv[3] ? [process.argv[3]] : Object.keys(MODOS)) for (let i = 1; i <= +(process.argv[2] ?? 2); i++) {
  const t = performance.now(), R = jugar(i, modo), { P, e } = R, w = peso(P), n = (v) => Math.round(v).toLocaleString('es-ES'); console.log(`${modo} ${i}: encargos ${P.enc}, vecinos ${n(e.pob)}, caja ${n(P.din)} (mín ${n(R.min)}, máx ${n(R.max)}), PIB ${n(P.pib.t)} = ${w.parte.toFixed(2)} % de España, ${w.rel.toFixed(2)} por cabeza; mina ${Math.round(P.pib.s.mina / P.pib.t * 100)} %, hierro ${Math.round(P.pib.s.hierro / P.pib.t * 100)} %, puerto ${Math.round(P.pib.s.puerto / P.pib.t * 100)} %; clima ${P.inv.clima.toFixed(0)}, tensión ${P.tension.toFixed(0)}, ánimo ${P.animo.toFixed(0)}, salud ${P.salud.toFixed(0)}, recelo ${P.sospecha.toFixed(0)}, influencia ${P.infl.toFixed(0)}, flota ${P.flota.n}+${P.flota.otros}, colonia ${M.colonia(P).toFixed(0)}; sucesos ${R.sucesos}, gacetas ${P.ed.at(-1)?.n}; ${(performance.now() - t).toFixed(0)} ms`);
  if (process.argv[4]) { console.log('  encargos por año:', R.hitos.map(([, d]) => (1876.6 + d / 360).toFixed(1)).join(' ')); console.log('  caja por año (miles):', R.caja.join(' ')); console.log('  PIB:', P.pibs.filter((_, j) => j % 4 === 0).map((q) => Math.round(q[1] / 1000)).join(' ')); }
}

/** Guardias, adelantos, defensas de la ría y líneas: lo justo para que todo se use. */
function servicios(P, modo, dado, uno) {
  const O = P.orden, T = P.tec, loco = modo === 'loco'; if (O) { if (O.g < SER.faltan(P) * (loco ? 2 : 0.8) && P.din > 9000) SER.ajustaGuardia(P, 1); if (dado() < 0.2) SER.mandaRonda(P, uno(['ronda:calle', 'ronda:muelle', 'ronda:taberna', 'trato:charla', 'trato:mano'])); }
  if (T) { if (!T.c) for (const k of Object.keys(TEC.ADELANTOS)) if (!TEC.impideT(P, k)) { TEC.estudia(P, k); break; } if (!TEC.escuelaIng(P) && P.din > TEC.costeEscuela(P) * 3) TEC.fundaEscuela(P); TEC.gastaT(P, P.din > 200000 ? 2 : 1); }
  if (RIA.abiertoR(P)) { const k = uno(Object.keys(RIA.OBRAS_R)); if (P.din > RIA.precioR(P, k) * 4) RIA.obraR(P, k); }
  if (LIN.abiertoV(P)) { const l = P.tra?.l ?? [], a = uno(P.barrios), b = uno(P.barrios), t = uno(Object.keys(LIN.TIPOS)); if (!LIN.impideL(P, a, b, t) && P.din > LIN.precioL(P, a, b, t) * 4) LIN.abrirL(P, a, b, t); for (const q of [...l]) { const c = LIN.cuentaL(P, q); if (c.lleno > 1.05) LIN.tocaL(P, q.id, 'mas'); else if (c.lleno < 0.4 && q.n > 1) LIN.tocaL(P, q.id, 'menos'); if (c.entra < c.gasta && P.dia % 3 === 0) { LIN.tocaL(P, q.id, q.p < 20 ? 'sube' : 'quita'); } } }
}
