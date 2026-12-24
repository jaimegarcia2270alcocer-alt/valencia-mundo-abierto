// Lo que hace el dinero de otros: levanta casas donde hay sitio, pide solares para fábricas y bancos, compra barcos y, si va mal, se marcha.
import { aviso, azar, casas, cuando, estado, hay, hecho, letra, linea, planta } from './partida.js';
import { EDIFICIOS as E, OBRAS as O } from './catalogo.js';
import { CASAS, caro, efecto, redondo } from './economia.js';
import { BARRIOS } from './plano.js';
const lim = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));

/** Primer solar libre donde quepa algo, dejando siempre sitio para la villa. */
export function hueco(P, k, deja = 0) {
  const e = E[k], l = []; for (const p of P.L.solares.values()) if (p.t === e.t && P.calles.includes(p.calle) && !P.casas[p.id] && (!e.en || e.en.includes(p.b))) l.push(p); return l.length > deja ? l[Math.floor(azar(P) * Math.min(l.length, 6))] : null;
}
const hornoLibre = (P) => P.L.hornos.find((h) => !P.hornos[h.id]);
/** Lo que piden las compañías. pone: qué se levanta; casa: de quién es el dinero; bolsa: capital que hace falta esperando sitio. */
export const PETICIONES = {
  taller: { pone: 'taller', casa: 'loc', titulo: 'Un taller busca solar', quien: 'Tres socios de aquí', texto: 'Quieren arreglar calderas de barco sin mandarlas a Inglaterra. Traen dinero, planos y una discusión sobre el nombre.', si: (P) => hay(P, 'taller') && cuantos(P, 'taller') < 12 },
  banco: { pone: 'banco', casa: 'loc', titulo: 'Un banco quiere esquina', quien: 'Familias con mina', texto: 'Dicen que el dinero de la mina está cansado de viajar. Piden un solar grande, con esquina y con aspecto de llevar allí dos siglos.', si: (P) => hay(P, 'banco') && cuantos(P, 'banco') < 5 },
  naviera: { pone: 'naviera', casa: 'loc', titulo: 'Una naviera nueva', quien: 'Un capitán jubilado', texto: 'Tiene tres barcos apalabrados y ningún sitio donde colgar el sombrero. Le basta un solar pequeño.', si: (P) => hay(P, 'naviera') && cuantos(P, 'naviera') < 9, hecho: (P) => { P.flota.otros += 3; } },
  ensanche: { pone: 'ensanche', casa: 'loc', titulo: 'Casas para el Ensanche', quien: 'Un constructor con prisa', texto: 'Ofrece levantar un edificio entero en Abando, con miradores y portero. El portero ya está; falta el edificio.', si: (P) => hay(P, 'ensanche') && P.gente.casco > 600 },
  horno: { pone: 'horno', casa: 'fra', titulo: 'Quieren encender un horno', quien: 'Una sociedad francesa y belga', texto: 'Tienen los planos, el capital y al ingeniero esperando en la fonda. Piden terreno junto a la ría. Darían trabajo a doscientos, y humo a todos.', si: (P) => hay(P, 'horno') && P.enc >= 13 && hornoLibre(P) && P.baja > 9000 },
};
const cuantos = (P, k) => Object.values(P.casas).filter((c) => c.k === k).length;
const costePieza = (P, k) => redondo((E[k]?.p ?? O[k].p[0]) * caro(P));
/** Los datos de la petición en curso, con cifras de hoy. */
export function peticion(P) { const q = P.peticion, d = q && PETICIONES[q.k]; if (!d) return null; const c = costePieza(P, d.pone); return { ...d, k: q.k, quedan: Math.max(0, Math.ceil((q.hasta - P.dia) / 30)), coste: c, parte: redondo(c * 0.35), capital: CASAS[d.casa], sitio: d.pone === 'horno' ? hornoLibre(P) : hueco(P, d.pone), donde: E[d.pone]?.en?.map((b) => BARRIOS[b].nombre).join(' o ') ?? 'junto a la ría' }; }
/** que: 'ceder' el solar, 'parte' (la villa pone un tercio y cobra un tercio) o 'no'. */
export function responder(P, que) {
  const q = peticion(P); if (!q) return 'Ya se han ido.'; if (que === 'no') { P.peticion = null; P.m.pide = P.dia; P.inv.clima = lim(P.inv.clima - 5); P.animo = lim(P.animo + 1); hecho(P, `La villa dice que no: ${q.titulo.toLowerCase()}`, 1, null, 'inventado', 'El dinero que no encuentra sitio se busca otro pueblo.'); return ''; }
  if (!q.sitio) return `No queda solar libre en ${q.donde}. Abra una calle o tire algo.`; if (que === 'parte' && P.din < q.parte) return 'No llega el dinero.'; const s = q.sitio;
  if (que === 'parte') { P.din -= q.parte; P.m.participa = (P.m.participa ?? 0) + 1; P.inv.clima = lim(P.inv.clima + 1); } else P.inv.clima = lim(P.inv.clima + 3);
  P.inv.bolsa = Math.max(0, P.inv.bolsa - q.coste); P.gastado = (P.gastado ?? 0) + q.coste; planta(P, q.pone, s.id, { priv: 1, ...(que === 'parte' ? { parte: 0.35 } : {}) }); q.hecho?.(P); P.peticion = null; P.m.pide = P.dia; hecho(P, `${q.titulo}: la villa cede el sitio`, 2, [s.x, s.y], 'inventado', `Capital ${q.capital.toLowerCase()}. ${que === 'parte' ? 'La villa va a medias, o casi: un tercio.' : 'La villa solo pone el suelo.'}`); return '';
}
function levanta(P, s) { // casas y tabernas que nadie encarga
  if (!P.obraPrivada || P.enc < 8 || P.inv.clima < 44) return; const llena = (k) => P.gente[k] > s.cabe[k] * 0.86; let n = Math.min(4, 1 + Math.floor(P.inv.bolsa / 90000));
  for (const [k, si, deja] of [['obrera', llena('obrera') && s.plantilla < 0.97, 5], ['casa', llena('casco'), 5], ['ensanche', hay(P, 'ensanche') && llena('casco'), 4], ['taberna', s.cub('taberna') < 0.6, 6], ['villa', llena('rica') && P.inv.loc > 30000, 4]]) { if (!n || !si || !hay(P, k)) continue; const c = costePieza(P, k); if (P.inv.bolsa < c * 1.3) continue; const p = hueco(P, k, deja); if (!p) continue; P.inv.bolsa -= c; P.gastado = (P.gastado ?? 0) + c; planta(P, k, p.id, { priv: 1 }); n--; P.m.privadas = (P.m.privadas ?? 0) + 1; }
  if (hay(P, 'mejoras') && n && azar(P) < 0.3 && P.inv.bolsa > 30000) { const l = casas(P).filter(([, c]) => c.priv && !c.m && c.q <= 0 && !c.mq && E[c.k].cabe && E[c.k].mejora); if (l.length) { const [id, c] = l[Math.floor(azar(P) * l.length)]; const v = redondo(E[c.k].mejora.p * caro(P)); P.inv.bolsa -= v; P.gastado += v; c.mq = E[c.k].mejora.d; P.cambios.push(+id); } }
}
function seVan(P) { // mal clima mucho tiempo: cierra lo último que vino
  P.m.malos = P.inv.clima < 30 ? (P.m.malos ?? 0) + 1 : Math.max(0, (P.m.malos ?? 0) - 1); if (P.m.malos < 7) return; P.m.malos = 1; if (P.flota.otros > 0) P.flota.otros = Math.max(0, P.flota.otros - 3); const l = casas(P).filter(([, c]) => c.priv && ['taller', 'banco', 'naviera'].includes(c.k)); if (!l.length) return; const [id, c] = l.at(-1), p = P.L.solares.get(+id); delete P.casas[id]; P.cambios.push(+id); P.m.idos = (P.m.idos ?? 0) + 1; aviso(P, `Cierra y se va: ${E[c.k].nombre.toLowerCase()}. El dinero no se siente querido.`, 'mal'); hecho(P, `Cierra ${c.k === 'taller' ? 'un taller' : c.k === 'banco' ? 'un banco' : 'una naviera'} y se lleva los muebles`, 4, [p.x, p.y], 'inventado', 'Llevaba meses sin entrar capital: entre tasas, jornales, huelgas y recelos, quien tenía dinero lo ha puesto en otro sitio.');
}
export function mesPrivado(P, s) {
  if (s.pob < 60) return; levanta(P, s); seVan(P); const q = P.peticion;
  if (q) { if (P.modo === 0 && P.dia - q.dia > 60 && !responder(P, 'ceder')) return; if (P.dia >= q.hasta) { const d = PETICIONES[q.k]; P.peticion = null; P.m.pide = P.dia; P.inv.clima = lim(P.inv.clima - 4); P.inv.bolsa *= 0.9; aviso(P, `${d.quien} ha esperado bastante. Se lleva el dinero a otro pueblo.`, 'mal'); P.m.perdidas = (P.m.perdidas ?? 0) + 1; } return; }
  if (P.enc < 8 || P.inv.clima < 42 || P.dia - (P.m.pide ?? 0) < 150 || efecto(P, 'huelga')) return; const l = Object.entries(PETICIONES).filter(([, d]) => d.si(P) && P.inv.bolsa > costePieza(P, d.pone) * 1.05); if (!l.length || azar(P) > 0.4) return; const [k, d] = l[Math.floor(azar(P) * l.length)]; P.peticion = { k, dia: P.dia, hasta: P.dia + 210 }; aviso(P, `${d.titulo}. Mire la tarjeta de peticiones.`, 'otro'); void linea; void cuando; void letra; void estado;
}
