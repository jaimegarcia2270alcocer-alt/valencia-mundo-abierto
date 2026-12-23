// «La Voz de la Zona» de este mes, las ayudas que das y los empresarios de la ciudad.
import { numero, SECCION } from '../simulacion/prensa.js';
import { abiertos, humorDe, MAGNATES, marca } from '../simulacion/magnates.js';
import { LEYES } from '../simulacion/politica.js';
import { costeNorma } from '../simulacion/economia.js';
import { barra, esc, num, pts } from './formato.js';

const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

/** El suplemento de humor: el hecho y el chiste van separados y con su etiqueta. */
const mosca = (M) => (!M ? '' : `<section class="moscardon"><header><b>El Moscardón</b><span>Suplemento de humor. Pica, pero no contagia.</span></header><div>${M.tapado ? `<article class="tapado"><h3>Retrato del mes</h3><p aria-hidden="true"><i></i><i></i><i></i></p><p>${esc(M.tapado)}</p></article>` : M.retrato ? `<article><h3>${esc(M.retrato.quien)}</h3><p><small>El hecho</small>${esc(M.retrato.hecho)}</p><p class="pica"><small>El picotazo</small>${esc(M.retrato.pica)}</p></article>` : ''}<aside><p><small>Casa consistorial</small>${esc(M.alcalde)}</p><p><small>Por palabras</small>${esc(M.anuncio)}</p></aside></div></section>`);

export function periodico(P) {
  const N = numero(P), A = N.anuncio, [a, b, ...resto] = N.otras, pieza = (n) => `<section><small>${SECCION[n.seccion]}</small><h3>${esc(n.titular)}</h3><p>${esc(n.texto)}</p></section>`;
  return `<article class="suceso decada diaria" role="dialog" aria-modal="true" aria-labelledby="t-diario"><div class="cabecera"><b>La Voz de la Zona</b><span>Patraix, ${MES[P.mes() % 12]} de ${P.anyo()} · Diario inventado · ${esc(N.clima)}</span><span>«${esc(N.lema)}»</span></div>
  <h2 id="t-diario">${esc(N.portada.titular)}</h2><p class="entrada">${esc(N.portada.texto)}</p>
  <div class="hoja"><div class="foto" role="img" aria-label="Foto de tu ciudad"></div><table><tbody>${N.cifras.map(([n, v, d, s]) => `<tr><th>${n}</th><td>${v}</td><td class="${d * s > 0 ? 'sube' : d * s < 0 ? 'baja' : ''}">${Math.abs(d) < 0.5 ? '=' : `${d > 0 ? '+' : '−'}${num(Math.abs(d))}`}</td></tr>`).join('')}</tbody><tfoot><tr><td colspan="3">Comparado con hace un año</td></tr></tfoot></table></div>
  ${N.pregunta?.length ? `<section class="encuesta"><h3>¿Qué le preocupa?</h3><dl>${N.pregunta.map(([n, v]) => `<div><dt>${n}</dt><dd>${barra(v, v > 50 ? 'mal' : '')}</dd></div>`).join('')}</dl></section>` : ''}
  <div class="columnas3"><div>${a ? pieza(a) : '<section><h3>Sin más novedades</h3><p>La redacción ha salido a buscarlas.</p></section>'}${resto[0] ? pieza(resto[0]) : ''}</div>
  <div>${b ? pieza(b) : ''}<section><small>Cartas al director</small><p><i>«${esc(N.carta)}»</i></p><p class="firma">${esc(N.firma)}</p></section></div>
  <div>${A ? `<div class="anuncio" style="--k:${A.color}"><small>Anuncio</small><b>${esc(A.nombre)}</b><span>${esc(A.lema)}</span></div>` : ''}<section><small>Deportes</small><p>${esc(N.club)}</p></section></div></div>
  ${N.comenta.length || resto.length > 1 ? `<div class="breves">${resto.length > 1 ? `<section><h3>Breves</h3><ul>${resto.slice(1, 5).map((n) => `<li><b>${Math.floor(n.mes / 12)}</b> ${esc(n.titular)}</li>`).join('')}</ul></section>` : ''}${N.comenta.length ? `<section><h3>Se oye en la calle</h3><ul>${N.comenta.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></section>` : ''}</div>` : ''}
  ${mosca(N.moscardon)}<p class="mancheta">Dirige ${esc(N.dirige[0])}. ${esc(N.dirige[2])} El periódico es de ${esc(N.dueno)}. ${N.tono}.</p>
  <div class="pie"><button data-a="cerrarPortada" class="fuerte">Doblar el periódico</button></div></article>`;
}

const QUIEN = { vecinos: 'vecinos', comercio: 'comercios', huerta: 'huerta', empresa: 'empresarios' };
export function ayudas(P) {
  const l = Object.entries(LEYES).filter(([, L]) => L.ayuda), total = l.reduce((s, [k]) => s + costeNorma(P, k), 0);
  return `<h3>Ayudas <em>${pts(total)} al mes</em></h3><p class="nota">Dinero público para quien tú digas. Unos te votarán y otros preguntarán por lo suyo. Si subes una justo antes de unas elecciones, da votos, pero huele mal. Tienes ${num(P.influencia)} puntos de política.</p>
  <div class="leyes">${l.map(([k, L]) => `<section><h4>${L.nombre}</h4><div class="niveles">${L.niveles.map((n, i) => { const c = P.costeLey(k, i), on = P.leyes[k] === i, g = Object.keys(QUIEN).filter((q) => L[q]?.[i]); return `<button id="le-${k}${i}" data-a="ley" data-k="${k}" data-v="${i}" aria-pressed="${on}" ${!on && P.influencia < c ? 'disabled' : ''}><b>${n}</b><span>${L.textos[i]}</span>${g.length ? `<span class="gustos">${g.map((q) => `<i class="${L[q][i] > 0 ? 'bien' : 'mal'}">${QUIEN[q]} ${L[q][i] > 0 ? '+' : '−'}${Math.abs(L[q][i])}</i>`).join('')}</span>` : ''}<small>${i ? `${pts(costeNorma(P, k, i))} al mes · ` : ''}${on ? 'En vigor' : `${c} de política`}</small></button>`; }).join('')}</div></section>`).join('')}</div>`;
}

export function magnates(P) {
  const l = Object.entries(P.magnates).filter(([, m]) => m.ido === undefined), idos = Object.entries(P.magnates).filter(([, m]) => m.ido !== undefined);
  if (!l.length && !idos.length) return '';
  return `<h3>Empresarios de la ciudad</h3><p class="nota">Son inventados. Abren cadenas en tus calles comerciales, dan trabajo y piden cosas. Les gustan los impuestos bajos y les molesta que ayudes a otros.</p>
  ${l.map(([k, m]) => `<section class="empresa magnate" style="--k:${MAGNATES[k].color}"><small>${MAGNATES[k].vende}</small><h4>${marca(P, k)}<em>${MAGNATES[k].persona}, ${MAGNATES[k].quien}</em></h4><p>${num(abiertos(P, k))} ${abiertos(P, k) === 1 ? 'local' : 'locales'}. ${humorDe(m.humor)}.</p>${barra(m.humor, m.humor < 30 ? 'mal' : m.humor > 60 ? 'bien' : '')}<button data-a="irCadena" data-v="${k}">Ver una tienda</button></section>`).join('')}
  ${idos.map(([k, m]) => `<p class="nota">${m.marca} se fue en ${Math.floor(P.mes() / 12) - Math.floor((P.luna() - m.ido) / 12)}.</p>`).join('')}<h3>Empresas que puedes traer</h3>`;
}
