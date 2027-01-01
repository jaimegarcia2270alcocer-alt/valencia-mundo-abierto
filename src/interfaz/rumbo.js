// Política, Rumbo: quién pesa en la Zona, los rasgos que dejan tus decisiones, lo que se acerca y los pactos.
import { barra, motivos, num } from './formato.js';
import { GRUPOS, MAYORIA, PARTIDOS } from '../simulacion/politica.js';
import { condiciones, deDonde, enCuanto, NIVEL, pegaSocio, PLAZO, PUNTOS, RASGOS, seAcerca, SOCIOS } from '../simulacion/rumbo.js';

const DICE = { recaudacion: 'lo que recaudas', demandaT: 'ganas de abrir talleres', influencia: 'puntos de política', sociedad: 'puntos de sociedad', fabrica: 'lo que hacen las fábricas', calidad: 'calidad de los barrios', ventas: 'ventas de las tiendas', cosecha: 'cosechas', vecinosMeta: 'apoyo de los vecinos', valor: 'valor del suelo', protestas: 'protestas', votos: 'votos', turismo: 'turismo' };
const POR = new Set(['recaudacion', 'influencia', 'sociedad', 'fabrica', 'ventas', 'cosecha', 'protestas', 'votos']);
export const efectos = (m) => Object.entries(m).map(([k, v]) => { const d = POR.has(k) ? Math.round((v - 1) * 100) : k === 'valor' ? Math.round(v * 100) : v, mal = (d < 0) !== (k === 'protestas'); return `<span class="${mal ? 'baja' : 'sube'}">${d > 0 ? '+' : '−'}${Math.abs(d).toLocaleString('es')}${POR.has(k) || k === 'valor' ? ' %' : ''} ${DICE[k] ?? k}</span>`; }).join('');

/** Quién gana y quién pierde con un cambio, para verlo antes de tocar. */
export function bandos(g) { const l = (s) => Object.keys(GRUPOS).filter((k) => Math.sign(g[k] ?? 0) === s).map((k) => GRUPOS[k].nombre).join(', '), a = l(1), c = l(-1); return `${a ? `<span class="sube">A favor: ${a}</span>` : ''}${c ? `<span class="baja">En contra: ${c}</span>` : ''}`; }

function pactos(P) {
  if (P.regimen() !== 'democracia' || P.oposicion) return '';
  const e = P.parlamento.escanos, s = P.rumbo.socio, lista = (k) => `<ul class="condiciones">${condiciones(P, k).map((c) => `<li class="${c.ok ? 'sube' : 'baja'}"><button data-a="ir" data-v="${c.ir}">${c.ok ? 'Cumplido' : 'Falta'} · ${c.texto}</button></li>`).join('')}</ul>`;
  if (s) { const mal = condiciones(P, s.k).some((c) => !c.ok); return `<h3>Pacto de gobierno</h3><section class="rasgo ${mal ? 'mal' : 'bien'}"><h4>${PARTIDOS[s.k].nombre} vota contigo</h4><p>Juntos sumáis ${e.tuyo + e[s.k]} de 99 votos. ${mal ? `Si no cumples en ${PLAZO - s.falla} ${PLAZO - s.falla === 1 ? 'mes' : 'meses'}, se van dando un portazo.` : 'Mientras cumplas, no tienes que convencerlos cada vez.'}</p>${lista(s.k)}<button data-a="romperPacto">Romper el pacto</button></section>`; }
  if (e.tuyo >= MAYORIA) return `<h3>Pacto de gobierno</h3><p class="nota">Tienes ${e.tuyo} de 99 votos: no necesitas a nadie. Pero cada elección que ganas seguida, la gente se cansa un poco más de ti.</p>`;
  return `<h3>Pacto de gobierno <em>tienes ${e.tuyo} votos y hacen falta ${MAYORIA}</em></h3><p class="nota">Un socio vota siempre contigo hasta las próximas elecciones, a cambio de dos normas. Si no las cumples en ${PLAZO} meses, se rompe.</p><div class="rasgos">${Object.keys(SOCIOS).map((k) => { const no = pegaSocio(P, k); return `<section class="rasgo"><h4>${PARTIDOS[k].nombre} <em>${e[k]} votos</em></h4><p>${SOCIOS[k].texto}</p>${lista(k)}<button id="so-${k}" data-a="pactarCon" data-v="${k}" ${no ? 'disabled' : ''}>${no || `Pactar: ${PUNTOS} de política`}</button></section>`; }).join('')}</div>`;
}

export function rumbo(P) {
  const Z = P.rumbo, viene = seAcerca(P), max = Math.max(...Object.values(Z.pesos));
  return `${viene.length ? `<h3>Lo que se acerca</h3><p class="nota">Las fechas las pone la historia de verdad. Lo fuerte que te pegue depende de ti: toca un motivo para ir a arreglarlo.</p>${viene.map((a) => { const [c, n] = NIVEL(a.v); return `<section class="rasgo viene ${c}"><h4>${a.nombre} <em>${enCuanto(a.faltan)}</em></h4><p>${a.que}</p><p class="como"><b>La Zona está: ${n.toLowerCase()}</b></p>${barra(a.v, c)}${motivos(a.por, true) || '<p class="nota">No hay nada que arreglar. Puedes dormir la siesta.</p>'}</section>`; }).join('')}` : ''}
  <h3>Cómo es la Zona <em>${Z.rasgos.length} ${Z.rasgos.length === 1 ? 'rasgo' : 'rasgos'}</em></h3><p class="nota">Lo que han ido dejando tus decisiones. Cada rasgo cambia algo mientras dura.</p>
  ${Z.rasgos.length ? `<div class="rasgos">${Z.rasgos.map((k) => { const r = RASGOS[k]; return `<section class="rasgo ${r.tono}"><h4>${r.nombre}</h4><p>${r.si(P) || ''}</p><p class="efectos">${efectos(r.m)}</p><small>${r.fin}</small></section>`; }).join('')}</div>` : '<p class="nota">Todavía no tiene fama de nada. Decide cosas y espera: la gente habla.</p>'}
  <h3>Quién pesa más</h3><p class="nota">La ciudad que construyes decide quién manda. Su peso cuenta en las elecciones, en tus puntos de política y en lo que cuesta cambiar una norma.</p>
  <div class="grupos">${Object.entries(GRUPOS).map(([k, g]) => { const d = Math.round((Z.pesos[k] - g.peso) * 100); return `<div><b>${g.nombre}</b><span>${num(Z.pesos[k] * 100)} %</span>${barra((Z.pesos[k] / max) * 100)}<small>${deDonde(P, k)} ${d > 0 ? `<span class="sube">Pesa más que en 1964.</span>` : d < 0 ? `<span class="baja">Pesa menos que en 1964.</span>` : ''}</small></div>`; }).join('')}</div>
  ${pactos(P)}`;
}
