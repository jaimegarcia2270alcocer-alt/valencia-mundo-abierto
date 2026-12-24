// Las hojas de la gente que manda: los empresarios (inventados) y los personajes de la época (reales).
import * as M from '../simulacion/empresarios.js';
import * as H from '../simulacion/personajes.js';
import { busto } from './bustos.js';
import { RETRATOS } from './archivo.js';
import { entintada } from '../vista/grabado.js';
import { dia, esc, icono, medidor, num } from './util.js';
// Fotos de archivo, si las hay, en ./fotos: su origen y licencia van en docs/BILBAO.md y en CREDITO.
const F = import.meta.glob('./fotos/*.webp', { eager: true, query: '?inline', import: 'default' }), FOTO = Object.fromEntries(Object.entries(F).map(([k, v]) => [k.split('/').at(-1).slice(0, -5), v]));
export const CREDITO = RETRATOS;
/** Un busto pasado por el buril. */
export const grabado = (k, clase = '') => (entintada(`b-${k}`) ? `<img class="busto ${clase}" src="${entintada(`b-${k}`)}" alt="">` : `<img class="busto ${clase}" data-tinta="buril" data-ancho="300" data-clave="b-${k}" src="${busto(k)}" alt="">`);
const signo = (v) => `${v > 0 ? '+' : '−'}${Math.abs(v)}`, sello = (t, x) => `<i class="sello ${t}">${x}</i>`;
export const empresarios = { nombre: 'Empresarios', icono: 'sombrero', abre: 'cuadra', cuerpo: (P) => {
  const l = M.presentes(P), idos = Object.keys(P.jefes ?? {}).filter((k) => !M.aqui(P, k));
  const ficha = (k) => { const J = P.jefes[k], p = M.persona(P, k), n = M.negociosDe(P, k), d = M.EMPRESARIOS[k], m = M.motivos(P, k).sort((a, b) => a[1] - b[1]), mal = m.filter(([, v]) => v < 0).slice(0, 3), bien = m.filter(([, v]) => v > 0).slice(-2).reverse();
    return `<article class="jefe ${J.humor < 28 ? 'seva' : ''}">${grabado(p.busto)}<div><header><b>${esc(p.nombre)}</b><small>${esc(p.quien)}</small></header><p class="rotulo">${icono(d.icono)}${esc(M.marca(P, k))} · ${esc(d.ramo)}</p><p><em>${esc(d.lema)}</em></p><div class="linea-dato"><span>${M.humorDe(J.humor)}</span>${medidor(J.humor)}<b>${num(J.humor)}</b></div><ul class="razones">${[...mal, ...bien].map(([t, v]) => `<li><span>${t}</span><b class="${v > 0 ? 'bien' : 'mal'}">${signo(v)}</b></li>`).join('')}</ul><footer><span>${n.length ? `${n.length} de ${d.tope} negocios` : 'Busca solar'}${J.veto > P.dia ? ' · sin solares por ahora' : ''}</span>${n.length ? `<button data-a="verjefe" data-v="${k}">Ver dónde</button>` : ''}</footer></div></article>`; };
  return `<p>Ponen el dinero, abren negocios y escriben cartas. Si se cansan, cierran y se van. ${sello('inventado', 'Todos inventados')}</p>${l.length ? `<div class="jefes">${l.map(ficha).join('')}</div>` : '<p class="vacio">Todavía no hay ninguno. Llegan cuando hay una mina abierta, vecinos y confianza en la villa.</p>'}${idos.length ? `<h4>Se fueron</h4><ul class="razones">${idos.map((k) => `<li><span>${esc(M.marca(P, k))}</span><small>${dia(P.jefes[k].ido)}. Pueden volver a los siete años, si se les olvida.</small></li>`).join('')}</ul>` : ''}`; } };
export const personajes = { nombre: 'Personajes', icono: 'retrato', cuerpo: (P) => {
  const l = H.vivos(P), n = H.cuantosRespaldos(P), prox = H.proximo(P);
  const ficha = (k) => { const q = H.PERSONAJES[k], ya = H.respaldado(P, k), no = q.ap && H.impideRespaldo(P, k); return `<article class="ilustre ${ya ? 'activa' : ''}"><figure>${FOTO[k] ? `<img src="${FOTO[k]}" alt="Retrato de ${esc(q.nombre)}"><figcaption>${esc(CREDITO[k] ?? '')}</figcaption>` : `<span class="medallon">${icono(q.icono)}</span>`}</figure><div><header><b>${esc(q.nombre)}</b><small>${esc(q.oficio)} · ${q.vida}</small></header><p>${esc(q.x)}</p>${q.aqui ? `<p class="porque">${esc(q.aqui)}</p>` : ''}${q.ap ? `<button data-a="respalda" data-v="${k}" ${no ? 'disabled' : ''}><span>${esc(q.ap[0])}</span><small>${ya ? esc(no) : `${esc(q.ap[3])} Cuesta ${num(H.costeRespaldo(P, k))} pesetas.${no ? ` ${esc(no)}` : ''}`}</small></button>` : ''}</div></article>`; };
  return `<p>Gente que vivió de verdad. Lo que se cuenta de ellos está documentado; que la villa del juego respalde su obra es cosa nuestra. ${sello('real', 'Personas reales')}</p><div class="linea-dato"><span>Obras respaldadas</span>${medidor((n / H.TOPE) * 100, 'medio')}<b>${n} de ${H.TOPE}</b></div><div class="jefes">${l.map(ficha).join('')}</div>${prox ? `<p class="vacio">El siguiente en aparecer: ${esc(prox.nombre)}, hacia ${Math.floor(prox.a[0])}.</p>` : ''}`; } };
