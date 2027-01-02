// 1989: las dos mitades se juntan siempre. Cómo se juntan depende de cómo se haya llegado, y desde ahí se lleva la ciudad entera.
import { EDIFICIOS as E } from './catalogo.js';
import { limitar as lim } from './ciudad.js';
import { fecha } from './tiempo.js';
import { ensancha } from './rival.js';
import { deGrupos } from './grupos.js';
import { humorNormas, norma as deNorma } from './normas.js';
import { rentaMon } from './monumentos.js';
import { aplicar, aviso, contar, cuadrillas, cuentas, gana, gasta, impuestos, inversores, jornales, noticia, talla } from './partida.js';

export const MUNDOS = {
  libros: { nombre: 'Como en los libros', lema: 'Una ciudad, un país y dos despertadores', texto: 'El Este se une al Oeste. Habrá bandera, moneda y fuegos artificiales; las llaves de las fábricas viajan en una caja de zapatos.', quien: 'Bonn', ayuda: 1.25, conf: 8, pat: 58 },
  moscu: { nombre: 'Capital de la Unión', lema: 'El Kremlin busca piso', texto: 'La Unión Soviética se reforma y, para demostrarlo, se muda. Berlín será su capital: ministerios, delegaciones y ochenta idiomas en la cola del pan. Al Oeste se le ofrece quedarse como barrio con costumbres propias.', quien: 'La Unión', ayuda: 1.5, conf: -14, pat: 70 },
  comuna: { nombre: 'Comuna Libre de Berlín', lema: 'Ni Washington, ni Moscú, ni lunes', texto: 'El Este no se hunde: se queda, sin Moscú y sin Seguridad del Estado, y el Oeste pide entrar. Berlín se declara ciudad autónoma. Se vota todo. Las votaciones acaban tarde.', quien: 'La Asamblea', ayuda: 0.7, conf: -20, pat: 60 },
  libre: { nombre: 'Ciudad libre', lema: 'De nadie, por fin', texto: 'Las cuatro potencias se van la misma tarde, por turnos y sin mirarse. Berlín será una ciudad sin ejércitos, con sellos propios y una frontera que se cruza en bicicleta.', quien: 'Naciones Unidas', ayuda: 0.9, conf: 6, pat: 55 },
  washington: { nombre: 'Asociada a Washington', lema: 'La acera más larga del mundo', texto: 'El Este se deshace antes de sentarse a hablar, y Washington propone un estatuto especial: moneda, bases y centros comerciales. Hay una bandera con más estrellas de las habituales en el cajón de alguien.', quien: 'Washington', ayuda: 1.5, conf: 18, pat: 68 },
  confe: { nombre: 'Una ciudad, dos ventanillas', lema: 'Se comparte el tranvía', texto: 'Ninguna mitad se come a la otra. Un solo ayuntamiento, dos sistemas y un pasillo en medio donde se decide todo. El pasillo tiene cafetera.', quien: 'La Mesa', ayuda: 0.95, conf: 2, pat: 55 },
  quiebra: { nombre: 'La ciudad de los acreedores', lema: 'Se vende, por partes o entera', texto: 'Las dos mitades llegan a la unión sin un marco. Se juntan las deudas, que es lo único que cuadra. En el ayuntamiento hay un despacho nuevo con la puerta siempre abierta: es el de los acreedores.', quien: 'Los acreedores', ayuda: 0.75, conf: -6, pat: 45 },
};
/** Las agujas que deciden el mundo. Se pueden mirar durante toda la partida. */
export function agujas(P) {
  const [w, e] = P.lados, n = (v) => lim(Math.round(v), 0, 100);
  return {
    moscu: n(P.bal * 0.75 + (e.pat - 50) * 0.6 + (e.ani - 45) * 0.9 + (P.m.ensayo ? 24 : 0) + (e.nivel - w.nivel) * 0.8 + 18), comuna: n(P.ref * 0.72 + (e.ani - 45) * 0.9 + (e.nivel - w.nivel) * 0.8 + (50 - e.pat) * 0.5 - e.miedo * 0.35 + (P.muro === 1 ? -14 : 17)),
    libre: n(P.des * 0.62 + (P.m.libre ? 26 : 0) + (P.m.puerta ? 8 : 0) - P.ten * 0.35 - Math.abs(P.bal) * 0.25 + 6), washington: n(-P.bal * 0.8 + (w.pat - 50) * 0.8 + (w.nivel - e.nivel) * 0.9 + (45 - e.ani) * 0.7 - P.des * 0.12), confe: n(P.des * 0.55 + (P.muro === 1 ? -12 : 7) + (P.m.mesa ? 12 : 0) + (P.m.tranvia ? 9 : 0) - Math.abs(w.nivel - e.nivel) * 0.8 + 6),
    quiebra: n((w.deuda / (1 + w.prd) + e.deuda / (0.6 + e.prd)) * 0.55 + (P.hitos.quiebra ?? 0) * 22 + e.mentira * 2.2),
  };
}
export function mundoDe(P) { const [k, v] = Object.entries(agujas(P)).sort((a, b) => b[1] - a[1])[0]; return v >= 55 ? k : 'libros'; }

/** Las calles que la linde partió: las más importantes, separadas entre sí. */
export function cortes(P) {
  const r = [], F = P.mapa.frontera; for (const t of P.red.tramos.values()) { const a = P.red.nodos.get(t.a), b = P.red.nodos.get(t.b); for (let i = 1; i < F.length; i++) { const [x1, y1] = F[i - 1], [x2, y2] = F[i], d = (b.x - a.x) * (y2 - y1) - (b.y - a.y) * (x2 - x1); if (!d) continue; const u = ((x1 - a.x) * (y2 - y1) - (y1 - a.y) * (x2 - x1)) / d, v = ((x1 - a.x) * (b.y - a.y) - (y1 - a.y) * (b.x - a.x)) / d; if (u >= 0 && u <= 1 && v >= 0 && v <= 1) { r.push({ t: t.id, x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, n: t.nombre, tipo: t.tipo, r: Math.atan2(b.y - a.y, b.x - a.x) }); break; } } }
  r.sort((a, b) => b.tipo - a.tipo || a.t - b.t); const s = []; for (const q of r) if (s.length < 14 && s.every((o) => Math.hypot(o.x - q.x, o.y - q.y) > 130)) s.push(q); return s;
}
const medio = (a, b, k, w = 'pob') => (a[k] * a[w] + b[k] * b[w]) / (a[w] + b[w]);
export function unir(P) {
  const [w, e] = P.lados, k = mundoDe(P), M = MUNDOS[k], mia = P.lados[P.lado], favor = { libros: 0, washington: 0, moscu: 1, comuna: 1 }[k], ni = (l) => ({ pob: l.pob, nivel: l.nivel, ani: l.ani, paro: l.paro ?? 0, prd: l.prd });
  const u = { k: 2, mundo: k, desde: P.mes, pob: w.pob + e.pob, tope: w.pob + e.pob, obrado: 0, com: 0, car: 0, mat: w.mat + e.mat, din: Math.max(20, w.din + e.din * 0.6), deuda: w.deuda + e.deuda, brig: 0, hilos: 4, ani: medio(w, e, 'ani') + 8, pat: M.pat, lib: k === 'moscu' ? 58 : 76, miedo: e.miedo * 0.4, prd: medio(w, e, 'prd'), conf: lim(w.conf + M.conf, 5, 95), tasa: Math.round(w.tasa), turno: 1, foco: -1, cola: [...w.cola, ...e.cola], priv: [...(w.priv ?? [])], bonos: [], hechas: {}, cartas: {}, flujo: { in: {}, out: {} }, mentira: e.mentira, nivel: medio(w, e, 'nivel'), s: { ...w.s }, tel: null, vig: 0, rep: null, pufo: (w.pufo + e.pufo) / 2 + 4, gente: structuredClone(mia.gente), gab: structuredClone({ obras: w.gab.obras, dinero: w.gab.dinero, orden: e.gab.orden, prensa: e.gab.prensa }),
    mitad: [ni(w), ni(e)], costura: P.muro === 1 ? 12 : P.muro === 2 ? 34 : 46, mando: lim((favor === undefined || favor === P.lado ? 58 : 42) + (mia.ani - 45) * 0.4, 20, 85), alq: 18, cortes: cortes(P), fab: 'despacio', ley: 'indemnizar', capital: k === 'moscu' ? 1 : 0, abiertas: 0, urna: P.mes + 13 };
  if (P.muro !== 1) u.cortes.forEach((c, i) => { if (P.muro === 0 || i % 2) c.ok = 1; }); P.muroFue = P.muro; P.muro = 0; P.unida = u; P.bloqueo = 0; P.activos = [];
  for (const p of P.red.parcelas.values()) if (p.l && p.k === 'altbau' && P.az() < 0.3) p.pr = 1; // casas con más de un dueño: el de los papeles y el que vive dentro
  noticia(P, 2, `${M.lema}.`, 'inventado', 5, { titulo: M.nombre }); P.hitos.union = P.mes; contar(P); P.nuevoMundo = k;
}

// ---- lo que solo se puede hacer con la ciudad entera ----
export const costeCorte = (c) => 6 + c.tipo * 4;
export function coser(P, i) { const u = P.unida, c = u?.cortes[i]; if (!c || c.ok || c.q) return 'Esa calle ya está.'; const d = costeCorte(c); if (u.din < d) return 'No hay dinero.'; gasta(u, 'Coser calles', d); c.q = 3; return ''; }
export const FABRICA = { salvar: { nombre: 'Modernizarla', texto: 'Cara y lenta. Casi todos conservan el trabajo.', d: 9 }, vender: { nombre: 'Venderla', texto: 'Entra dinero hoy. Mañana, según el comprador.', d: 0 }, bailar: { nombre: 'Dejarla a quien quiera usarla', texto: 'Talleres, música y ninguna licencia en regla.', d: 1 } };
export function fabrica(P, id, modo) {
  const u = P.unida, p = P.red.parcelas.get(id); if (!u || !p || p.k !== 'veb' || p.obra) return 'Ahí no hay fábrica que decidir.'; const f = FABRICA[modo]; if (u.din < f.d) return 'No hay dinero.'; if (f.d) gasta(u, 'Fábricas', f.d); P.cambios.add(id);
  if (modo === 'salvar') { p.obra = { k: 'industria', h: 4, t: 4, q: 0 }; u.cola.push(id); } else if (modo === 'bailar') { p.k = 'club'; p.d = 0; p.a = fecha(P.mes).a; u.alq = lim(u.alq + 0.4, 0, 100); } else { gana(u, 'Venta de fábricas', 5); if (P.az() < 0.42) p.k = 'industria'; else { p.k = 'vacia'; p.d = 1; u.mitad[1].ani -= 0.35; } } return '';
}
export function politica(P, k, v) { if (P.unida) P.unida[k] = v; }

export function vivirUnida(P, dt) {
  const u = P.unida, M = MUNDOS[u.mundo], A = cuentas(P, 2), [w, e] = u.mitad, an = (P.mes - u.desde) / 12, bono = (k) => u.bonos.reduce((s, b) => s + (b[k] ?? 0), 0) + (u.normas ? (k === 'ani' ? humorNormas(u) : deNorma(u, k)) : 0) + (u.gr ? deGrupos(u, k) : 0); u.pob = w.pob + e.pob; u.bonos = u.bonos.filter((b) => b.hasta > P.mes);
  u.tope = Math.max(u.tope, u.pob); const R = rentaMon(P, 2); A.tie += R.tie; u.brig = jornales(u); u.mat = Math.min(900, u.mat + (14 + A.ladrillo) * dt);
  // trabajo por mitades: quien vive en una puede trabajar en la otra según lo cosida que esté
  const pasa = lim(0.15 + u.costura / 110, 0, 0.9), manoW = w.pob * 0.46, manoE = e.pob * 0.5, veb = (P.A[1].n.veb ?? 0) * E.veb.empleo, pW = P.A[0].empleo + w.pob * 0.16, pE = P.A[1].empleo - veb * lim(an * 0.09, 0, 0.75) + e.pob * 0.17, sobraW = Math.max(0, pW - manoW), sobraE = Math.max(0, pE - manoE);
  w.paro = lim(1 - (pW + sobraE * pasa) / manoW, 0.02, 0.6); e.paro = lim(1 - (pE + sobraW * pasa) / manoE, 0.02, 0.6); u.paro = (w.paro * manoW + e.paro * manoE) / (manoW + manoE); u.ocup = manoW * (1 - w.paro) + manoE * (1 - e.paro); u.mano = manoW + manoE; u.faltan = 0;
  u.prd += u.prd * 0.0011 * (0.6 + u.conf / 100) * (u.prd > 4 ? 0.5 : 1) * dt; w.prd += (u.prd * 1.03 - w.prd) * 0.02 * dt; e.prd += (u.prd * (0.72 + u.costura / 400) - e.prd) * 0.012 * dt;
  const imp = impuestos(u); gana(u, 'Impuestos', imp * dt); gana(u, M.quien, 13 * talla(u) * M.ayuda * (0.5 + u.pat / 100) * (an < 8 ? 1 : 0.75) * Math.sqrt(u.prd) * dt); gana(u, 'Visitantes', (A.tur * 0.35 + Math.min(14, an) * 0.8 + R.ani * 0.3) * dt);
  gasta(u, 'Se pierde por el camino', imp * (u.pufo / 260) * dt); gasta(u, 'Servicios', A.mes * (0.45 + u.prd * 0.4) * dt); gasta(u, 'Ayuntamiento', 0.2 * Math.sqrt(u.pob / 1000) * u.prd * dt); gasta(u, 'Paro y pensiones', u.paro * 0.5 * Math.sqrt(u.mano / 1000) * u.prd * dt); gasta(u, 'Fábricas del Este', (P.A[1].n.veb ?? 0) * 0.1 * Math.sqrt(u.prd) * dt); if (u.deuda) gasta(u, 'Intereses', u.deuda * (u.mundo === 'quiebra' ? 0.007 : 0.0045) * dt);
  if (u.normas) { u.pat += deNorma(u, 'pat') * dt; const d = deNorma(u, 'din') * talla(u) * u.prd * dt; if (d) (d > 0 ? gana : gasta)(u, 'Normas de la ciudad', Math.abs(d)); }
  if (u.din < 0) { u.deuda -= u.din; u.din = 0; if (u.deuda > 700) { u.deuda = 420; u.mando -= 15; u.ani -= 8; aviso(P, 'mal', 'La ciudad no puede pagar. Los acreedores perdonan una parte y se quedan con dos edificios y la paciencia.'); } } else if (u.din > 60 && u.deuda) { const v = Math.min(u.deuda, (u.din - 60) * 0.08 * dt); u.deuda -= v; u.din -= v; } if (u.din > 160) u.din -= (u.din - 160) * 0.04 * dt;
  const mc = 48 + M.conf * 0.5 - (u.tasa - 20) * 1.2 + (u.costura - 40) * 0.12 + R.conf * 0.5 + bono('conf'); u.conf = lim(u.conf + (lim(mc, 5, 95) - u.conf) * 0.06 * dt, 0, 100); cuadrillas(P, u, dt); inversores(P, u, A, dt);
  for (const c of u.cortes) if (c.q) { c.q -= dt; if (c.q <= 0) { c.q = 0; c.ok = 1; u.costura = lim(u.costura + 2.5, 0, 100); u.ani += 0.8; aviso(P, 'bien', `${c.n} vuelve a ser una sola calle.`); noticia(P, 2, `Se reabre ${c.n}. El primero en cruzar es un señor que solo iba a por el pan.`, 'inventado', 2, { titulo: `${c.n}, de punta a punta` }); } }
  // fábricas y casas con reclamación, al ritmo de la norma elegida
  u.fr = (u.fr ?? 0) + dt * (u.fab === 'vender' ? 2.2 : u.fab === 'salvar' ? 0.8 : 0.35); while (u.fr >= 1) { u.fr--; const v = [...P.red.parcelas.values()].filter((p) => p.k === 'veb' && !p.obra); if (v.length) fabrica(P, v[Math.floor(P.az() * v.length)].id, u.fab === 'vender' ? 'vender' : u.fab === 'salvar' ? (u.din > 40 ? 'salvar' : 'vender') : P.az() < 0.3 ? 'bailar' : 'vender'); }
  u.pr = (u.pr ?? 0) + dt * (u.ley === 'devolver' ? 7 : 3.5); if (u.pr >= 1) { const c = [...P.red.parcelas.values()].filter((p) => p.pr); while (u.pr >= 1) { u.pr--; const p = c.splice(Math.floor(P.az() * c.length), 1)[0]; if (!p) break; delete p.pr; P.cambios.add(p.id); if (u.ley === 'devolver') { if (P.az() < 0.4) { p.k = 'loft'; p.d = 0; p.a = fecha(P.mes).a; u.alq = lim(u.alq + 0.05, 0, 100); e.ani -= 0.03; } } else gasta(u, 'Indemnizaciones', 0.35); } } u.reclama = [...P.red.parcelas.values()].reduce((s, p) => s + (p.pr ? 1 : 0), 0);
  // los dueños arreglan y suben el alquiler; la vivienda social lo frena
  u.lo = (u.lo ?? 0) + dt * (u.conf / 50) * 1.6; if (u.lo >= 1) { const c = [...P.red.parcelas.values()].filter((p) => p.k === 'altbau' && !p.obra && !p.m && !p.pr && p.d < 2 && p.a < 1962 && (p.b * 31 + p.id) % 3 === 0); while (u.lo >= 1) { u.lo--; const p = c.splice(Math.floor(P.az() * c.length), 1)[0]; if (!p) break; p.d = 0; p.e = 0; if (P.az() < 0.5) p.k = 'loft'; P.cambios.add(p.id); } }
  const casas = A.buena / u.pob, soc = ((A.n.social ?? 0) + (A.n.panel ?? 0) + (A.n.pisos ?? 0)) / Math.max(1, A.total) * 100, ma = lim(20 + (u.conf - 40) * 0.5 + (1.08 - casas) * 90 + (A.n.loft ?? 0) * 0.05 + (A.n.club ?? 0) * 0.3 - soc * 0.9 + an * 0.7, 4, 98); u.alq += (ma - u.alq) * 0.02 * dt;
  const S = u.s, ps = u.pob; S.com = 1; S.cal = 1; S.tec = lim(casas, 0, 1.1); S.tra = lim(1 - u.paro * 2.2, 0, 1); S.ser = 0.35 * lim(A.cab / ps, 0, 1) + 0.35 * lim(A.sal / ps, 0, 1) + 0.15 * lim(A.gus / ps, 0, 1.2) + 0.15 * lim(A.ale / ps, 0, 1.2); S.bie = lim((A.tie / ps) * 1.05, 0, 1); u.bie = S.bie * u.prd;
  for (const [i, m] of [w, e].entries()) { const a = P.A[i], v = 100 * (0.32 + 0.2 * lim((a.casa / m.pob - 0.3) / 0.7, 0, 1) + 0.16 * lim(1 - m.paro * 2, 0, 1) + 0.18 * lim(m.prd / 3.6, 0, 1) + 0.14 * S.ser) - u.alq * 0.06; m.nivel += (lim(v, 5, 100) - m.nivel) * 0.12 * dt; const q = 6 + m.nivel * 0.62 - m.paro * 34 + (u.costura - 40) * 0.08 - (u.alq - 30) * 0.1 + R.ani * 0.6 + bono('ani') + (u.lib + bono('lib') - 60) * 0.1; m.ani += (lim(q, 3, 97) - m.ani) * 0.1 * dt; }
  u.nivel = medio(w, e, 'nivel'); u.ani = lim(u.ani + (medio(w, e, 'ani') - u.ani) * 0.12 * dt, 0, 100);
  const brecha = Math.abs(w.nivel - e.nivel) + Math.abs(w.paro - e.paro) * 60, hechas = u.cortes.filter((c) => c.ok).length / Math.max(1, u.cortes.length); u.abiertas = hechas; const mcz = lim(12 + hechas * 36 + Math.min(20, an * 1.1) + 16 - brecha * 1.5 - (u.reclama > 200 ? 5 : 0), 0, 100); u.costura = lim(u.costura + (mcz - u.costura) * 0.02 * dt, 0, 100); u.brecha = brecha;
  const v = e.pob * lim((w.nivel - e.nivel + (e.paro - w.paro) * 50) * 0.00006, -0.0006, 0.0014) * dt; e.pob -= v; w.pob += v * 0.6; for (const m of [w, e]) m.pob += m.pob * lim((casas - 0.98) * 0.004 + (u.ani - 50) * 0.00002, -0.0008, 0.0011) * dt; P.marcha = v / dt;
  u.mando = lim(u.mando + ((u.ani - 46) * 0.03 + (u.costura - 40) * 0.008) * dt, 0, 100); u.pat = lim(u.pat + (M.pat - u.pat) * 0.004 * dt, 0, 100); u.hilos = Math.min(12, u.hilos + 0.05 * dt); u.miedo = Math.max(0, u.miedo - 0.3 * dt);
  if (P.mes >= u.urna) { u.urna = P.mes + 60; const voto = lim(18 + u.mando * 0.3 + u.ani * 0.34 + (P.az() - 0.5) * 7, 10, 74), bien = voto >= 38; u.voto = voto; aplicar(P, 2, bien ? { mando: 8, ani: 2 } : { mando: -6, conf: -5, bono: { conf: -8, dura: 20, por: 'Coalición de cuatro' } }); const t = `Primera cifra de la noche: ${voto.toFixed(1).replace('.', ',')} % para tu lista. ${bien ? 'Sigues.' : 'Gobernarás con tres partidos que no se saludan.'}`; aviso(P, bien ? 'bien' : 'mal', t); noticia(P, 2, t, 'inventado', 3, { titulo: 'Elecciones en la ciudad entera' }); }
  if (P.bots) { if (casas < 1 && u.mat > 30) ensancha(P, u, A); for (const [i, c] of u.cortes.entries()) if (!c.ok && !c.q && u.din > costeCorte(c) + 25) { coser(P, i); break; } if (u.foco < 0) { const b = casas < 1 && Object.entries(A.barrios).filter(([, q]) => q[1]).sort((x, y) => y[1][1] - x[1][1])[0]; if (b) u.foco = +b[0]; } u.tasa = u.deuda > 100 ? 25 : 20; u.fab = 'salvar'; }
}
