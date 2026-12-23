// Las familias que sigues, lo que se comenta y la portada de cada década.
import { CASAS, CURROS, FAMILIAS, quienEs } from '../simulacion/familias.js';
import { DIVISIONES } from '../simulacion/pulso.js';
import { encuesta, TEMAS } from '../simulacion/opinion.js';
import { NIVELES } from '../simulacion/trabajo.js';
import { barra, esc, num } from './formato.js';

const animo = (v) => (v > 68 ? ['bien', 'Contentos'] : v > 48 ? ['', 'Tirando'] : v > 30 ? ['ojo', 'Cansados'] : ['mal', 'Hartos']);
const LEMA = { tirada: 'Les tiraste la casa', beca: 'Les pagaste los estudios', preso: 'No llamaste cuando se lo llevaron', libre: 'Llamaste y lo soltaron', salvada: 'Les salvaste el campo', silencio: 'No contestaste a su carta', papeles: 'Les arreglaste los papeles', barro: 'Se les llenó la casa de barro' };

export function vecinos(P) {
  const l = P.gente.familias, C = P.pulso.club, radio = P.gente.radio.slice(0, 12), M = P.pulso.moda;
  const pide = P.opinion.pide, top = encuesta(P).filter(([, v]) => v > 8).slice(0, 5);
  return `${top.length ? `<h3>Lo que preocupa</h3>${pide ? `<p class="pide"><b>La ciudad pide: ${TEMAS[pide.que].nombre.toLowerCase()}.</b> ${TEMAS[pide.que].arregla} Si baja de ${num(pide.meta)}, lo agradecerán: vecinos +6, política +8 y sociedad +6.</p>` : ''}<ul class="cuentas">${top.map(([k, v]) => `<li><span>${TEMAS[k].nombre}</span>${barra(v, v > 50 ? 'mal' : '')}<b>${num(v)}</b></li>`).join('')}</ul><p class="nota">Cada ciudad tiene sus manías. En otra partida se quejarán de otras cosas.</p><h3>Familias</h3>` : ''}
  ${l.length ? `<p class="nota">Son familias inventadas. Viven en tu ciudad de verdad: si sube el alquiler, falta trabajo o les tiras la casa, lo notan ellas.</p>` : '<p>Todavía no conoces a nadie. Cuando haya vecinos, algunos te contarán su vida.</p>'}
  ${l.map((f) => { const F = FAMILIAS[f.id], [n, nace] = quienEs(f), [c, t] = animo(f.animo), antes = F.gente.slice(0, f.gen).map(([x]) => x), marcas = Object.keys(LEMA).filter((k) => f.marcas[k]);
    return `<section class="familia"><h4>${F.nombre}<b class="${c}">${t}</b></h4><p><b>${n}</b>, ${P.anyo() - nace} años. ${antes.length ? `Antes, ${antes.join(' y ')}.` : F.de}</p>
    <dl><dt>${CASAS[f.casa]}</dt><dd>${f.p && f.casa !== 'fuera' ? `<button data-a="irFamilia" data-v="${f.id}">Ver dónde</button>` : ''}</dd><dt>${CURROS[f.curro]}</dt><dd>${NIVELES[f.nivel].nombre}</dd><dt>Ahorros</dt><dd>${f.ahorro < 8 ? 'Nada' : f.ahorro < 35 ? 'Algo en una lata' : f.ahorro < 75 ? 'En el banco' : 'Bastantes'}</dd></dl>
    ${marcas.length ? `<p class="marcas">${marcas.map((k) => `<span>${LEMA[k]}, ${f.marcas[k]}</span>`).join('')}</p>` : ''}
    <ol class="diario">${f.vida.slice(0, 3).map(([m, x]) => `<li><time>${Math.floor(m / 12)}</time><span>${esc(x)}</span></li>`).join('')}</ol>${f.vida.length > 3 ? `<details><summary>Lo de antes</summary><ol class="diario">${f.vida.slice(3).map(([m, x]) => `<li><time>${Math.floor(m / 12)}</time><span>${esc(x)}</span></li>`).join('')}</ol></details>` : ''}</section>`; }).join('')}
  ${C ? `<h3>Unió Esportiva Patraix</h3><p>En ${DIVISIONES[C.div]}. El año pasado quedó ${C.puesto}.ª${C.titulos ? ` y tiene ${C.titulos} ${C.titulos === 1 ? 'Liga' : 'Ligas'}` : ''}.</p>` : ''}
  ${M ? `<h3>De moda</h3><p>${esc(M.calle)}. Vende más y vivir allí sale más caro.</p>` : ''}
  ${radio.length ? `<h3>Lo que se comenta</h3><ol class="diario">${radio.map((r) => `<li><time>${Math.floor(r.mes / 12)}</time><span>${esc(r.texto)}</span></li>`).join('')}</ol>` : ''}`;
}

/** La portada entera. Es de papel y se cierra para seguir jugando. */
export function portadaDecada(D, { cierra = 'seguir', texto = 'Seguir' } = {}) {
  return `<article class="suceso decada" role="dialog" aria-modal="true" aria-labelledby="t-decada"><div class="cabecera"><b>La Voz de la Zona</b><span>Patraix, enero de ${D.anyo} · Número especial: ${D.decada} · Portada inventada</span></div>
  <h2 id="t-decada">${esc(D.titular)}</h2><p class="entrada">${esc(D.entrada)}</p>
  <div class="hoja"><div class="foto" role="img" aria-label="Foto de tu ciudad"></div><table><thead><tr><th></th><th>Antes</th><th>Ahora</th></tr></thead><tbody>${D.cifras.map(([n, a, b, ok]) => `<tr><th>${n}</th><td>${a}</td><td class="${ok ? 'sube' : 'baja'}">${b}</td></tr>`).join('')}</tbody></table></div>
  <div class="columnas3">${D.gente.length ? `<section><h3>Vecinos</h3>${D.gente.map(([n, , t]) => `<p>${esc(t)}</p>`).join('')}</section>` : ''}
  <section><h3>Fue noticia</h3>${D.breves.length ? `<ul>${D.breves.map(([a, t]) => `<li><b>${a}</b> ${esc(t)}</li>`).join('')}</ul>` : '<p>Nada que contar. Se agradece.</p>'}</section>
  <section>${D.otra ? `<h3>${esc(D.otra[0])}</h3><p>${esc(D.otra[1])}</p>` : ''}<h3>Deportes</h3><p>${esc(D.club)}</p></section></div>
  ${D.visado ? '<p class="visado">Visado por la censura. Aquí iba otra noticia.</p>' : ''}
  <div><button data-a="${cierra}" class="fuerte">${texto}</button></div></article>`;
}
