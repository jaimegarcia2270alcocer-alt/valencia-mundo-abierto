// Política, Grupos y el pleno: quién habla por cada uno, qué quiere, cómo va la votación y qué puedes hacer para ganarla.
import { barra, esc, motivos, num, pts } from './formato.js';
import { pintado } from './arte.js';
import { bandos, pactos } from './rumbo.js';
import { ESCANOS, GRUPOS, LEYES, MAYORIA, PARTIDOS } from '../simulacion/politica.js';
import { deDonde } from '../simulacion/rumbo.js';
import { motivosGrupo, suma } from '../simulacion/motivos.js';
import { apoyos, dirigente, enfadoDecreto, falta, GESTOS, golpe, pegaGesto, pegaPropuesta, pegaRecibir, precioCeder, precioPropuesta, queja, RECIBIR, votos } from '../simulacion/cortes.js';

const PINTA = { vecinos: 'casas', comercio: 'mercado', huerta: 'naranja', empresa: 'engrane' };
const mes = (n) => (n === 1 ? '1 mes' : `${n} meses`);

// 99 asientos en cinco filas, ordenados de izquierda a derecha
const ASIENTOS = (() => { const f = [46, 58, 70, 82, 94], t = f.reduce((a, b) => a + b, 0), l = []; let queda = ESCANOS; f.forEach((r, i) => { const n = i === 4 ? queda : Math.round((ESCANOS * r) / t); queda -= n; for (let j = 0; j < n; j++) { const a = Math.PI * (1 - j / (n - 1)); l.push([a, 100 + r * Math.cos(a), 100 - r * Math.sin(a)]); } }); return l.sort((a, b) => b[0] - a[0]); })();
/** El pleno visto desde arriba. trozos: [[color, asientos, los que dicen que sí]]. */
export function hemiciclo(trozos, centro, pie) {
  let i = 0, s = ''; for (const [c, n, si = n] of trozos) for (let j = 0; j < n && i < ESCANOS; j++, i++) s += `<circle cx="${ASIENTOS[i][1].toFixed(1)}" cy="${ASIENTOS[i][2].toFixed(1)}" r="4.700" fill="${c}"${j < si ? '' : ' class="no"'}/>`;
  return `<svg class="hemiciclo" viewBox="0 0 200 112" role="img" aria-label="${esc(`${centro}. ${pie}`)}">${s}<text x="100" y="93">${centro}</text><text x="100" y="107" class="pie">${pie}</text></svg>`;
}
export const escanosPleno = (e, pie) => hemiciclo(Object.entries(PARTIDOS).map(([k, p]) => [p.color, e[k]]), `${e.tuyo}`, pie);

function sala(P, k, nivel, T) {
  const l = apoyos(P, k, nivel, T), v = votos(P, k, nivel, T), de = P.regimen() === 'democracia' ? 99 : 100;
  let tr; if (de === 99) { const e = P.parlamento.escanos; tr = [['tuyo', e.tuyo, e.tuyo], ...['vecinos', 'comercio', 'huerta'].map((p) => [p, e[p], l.find((m) => m.g === p)?.v ?? 0])].map(([p, n, si]) => [PARTIDOS[p].color, n, si]); } else tr = [[v >= MAYORIA ? '#7fb845' : '#d08a2a', v], ['#3c4036', 99 - Math.min(99, v)]];
  return { v, de, dibujo: hemiciclo(tr, `${v}`, `de ${de} · hacen falta ${MAYORIA}`), cuentas: `<div class="cuentas-voto">${l.map((m) => `<span class="${m.v < 0 ? 'baja' : ''}">${m.nombre}<b>${m.v > 0 ? '+' : m.v < 0 ? '−' : ''}${Math.abs(m.v)}${m.de ? ` de ${m.de}` : ''}</b></span>`).join('')}</div>` };
}

/** Lo que se está discutiendo ahora mismo. */
export function pleno(P) {
  const T = P.cortes.curso, A = P.cortes.actas[0];
  if (!T) return A && P.mes() - A.mes < 24 ? `<p class="nota">Lo último del pleno: «${LEYES[A.k].niveles[A.nivel]}» (${LEYES[A.k].nombre.toLowerCase()}), ${A.si ? 'aprobada' : 'rechazada'} con ${A.v} de ${A.de}.</p>` : '';
  const L = LEYES[T.k], S = sala(P, T.k, T.nivel, T), g = P.gustos(T.k, T.nivel), q = T.dura - T.lleva;
  return `<section class="pleno ${S.v >= MAYORIA ? 'bien' : 'mal'}"><header><h3>En el pleno: «${L.niveles[T.nivel]}»</h3><p>${L.nombre}. Se vota en ${mes(q)}. Si se votara hoy, ${S.v >= MAYORIA ? '<b class="sube">saldría adelante</b>' : '<b class="baja">se perdería</b>'}.</p></header>
  <div class="sala">${S.dibujo}${S.cuentas}</div>
  <div class="mesas">${Object.entries(GRUPOS).map(([k, G]) => { const D = dirigente(P, k), hecho = T.hechos[k]; return `<div>${pintado(PINTA[k])}<p><b>${D.nombre}</b><small>${G.nombre} · ${g[k] > 0 ? '<span class="sube">a favor</span>' : g[k] < 0 ? '<span class="baja">en contra</span>' : 'les da igual'} · ${D.titulo.toLowerCase()}</small></p>${hecho ? `<em>${hecho === 'ceder' ? 'Compensados' : 'Ya habéis hablado'}</em>` : Object.entries(GESTOS).map(([c, x]) => { const no = pegaGesto(P, k, c); return `<button data-a="gesto" data-k="${k}" data-v="${c}" ${no ? 'disabled' : ''} data-g="${x.nombre}|${x.texto} ${D.pinta}"><b>${x.nombre}</b><small>${x.politica} de política${c === 'ceder' ? ` y ${pts(precioCeder(P))} al mes` : ''}</small></button>`; }).join('')}</div>`; }).join('')}</div>
  ${T.actas.length ? `<ul class="actas">${T.actas.map((a) => `<li>${a}</li>`).join('')}</ul>` : ''}<button data-a="retirarNorma">Retirarla antes de perder</button></section>`;
}

/** La norma que has tocado: cómo quedaría la votación y las dos maneras de sacarla. */
export function estudiar(P, sel) {
  if (!sel) return ''; const { k, n } = sel, L = LEYES[k]; if (P.leyes[k] === n) return '';
  const S = sala(P, k, n, null), no = pegaPropuesta(P, k, n), c = P.costeLey(k, n), at = P.influencia < c;
  return `<div class="estudio"><div class="sala">${S.dibujo}${S.cuentas}</div><div class="dosbotones"><button class="fuerte" data-a="proponer" data-k="${k}" data-v="${n}" ${no ? 'disabled' : ''}><b>${no || 'Llevarla al pleno'}</b><small>${precioPropuesta(P, k, n)} de política. Se vota en ${mes(2 + Math.abs(n - P.leyes[k]))} y mientras puedes negociar</small></button>
  <button data-a="ley" data-k="${k}" data-v="${n}" ${at ? 'disabled' : ''}><b>Por decreto, hoy mismo</b><small>${c} de política. Los que están en contra te apoyan ${enfadoDecreto(P)} puntos menos</small></button></div></div>`;
}

export function grupos(P) {
  const E = P.cortes.empuja, max = Math.max(...Object.values(P.rumbo.pesos));
  return `${E ? empuje(P, E) : ''}<p class="nota">Cuatro grupos mandan en la Zona. Cuánto pesa cada uno depende de lo que construyes. Cuánto te quiere, de lo que decides.</p>
  <div class="fichas">${Object.entries(GRUPOS).map(([k, G]) => { const D = dirigente(P, k), v = P.grupos[k], l = motivosGrupo(P, k), va = Math.max(0, Math.min(100, suma(l))), q = queja(P, k), w = P.rumbo.pesos[k], d = Math.round((w - G.peso) * 100);
    return `<section class="grupo"><header>${pintado(PINTA[k])}<div><h4>${G.nombre}</h4><small>${D.nombre}</small></div><b class="${v < 35 ? 'mal' : v > 60 ? 'bien' : ''}">${num(v)}</b></header><p class="dice">${D.dice}</p><p class="genio"><b>${D.titulo}.</b> ${D.pinta}</p>
    <div class="peso"><span>Pesa ${num(w * 100)} %${d ? ` <em class="${d > 0 ? 'sube' : 'baja'}">${d > 0 ? '+' : '−'}${Math.abs(d)} desde 1964</em>` : ''}</span>${barra((w / max) * 100)}<small>${deDonde(P, k)}</small></div>
    <div class="peso"><span>Te apoya: ${num(v)} de 100 <em class="${va > v + 1 ? 'sube' : va < v - 1 ? 'baja' : ''}">${va > v + 1 ? `subiendo hacia ${num(va)}` : va < v - 1 ? `bajando hacia ${num(va)}` : 'sin cambios'}</em></span>${barra(v, v < 35 ? 'mal' : v > 60 ? 'bien' : '')}</div>${motivos(l)}
    ${q ? `<button class="quiere" data-a="verLey" data-k="${q.k}" data-v="${q.nivel}"><small>Lo que más les gustaría</small><b>${LEYES[q.k].nombre}: ${LEYES[q.k].niveles[q.nivel].toLowerCase()}</b></button>` : '<p class="nota">No piden ninguna norma nueva. Disfrútalo.</p>'}</section>`; }).join('')}</div>${pactos(P)}`;
}

function empuje(P, E) {
  const D = dirigente(P, E.g), L = LEYES[E.k], G = golpe(E.g), no = pegaRecibir(P), ya = P.cortes.curso?.k === E.k;
  return `<section class="empuje"><header>${pintado('telegrama')}<div><h3>${GRUPOS[E.g].nombre} empujan</h3><p>${D.nombre} quiere «${L.niveles[E.nivel].toLowerCase()}» en ${L.nombre.toLowerCase()}.</p></div></header>${barra(E.fuerza, E.fuerza > 60 ? 'mal' : '')}
  <p>${ya ? 'Está en el pleno. Mientras se discute, esperan.' : `Si no haces nada, en unos ${mes(falta(P, E))}: <b>${G.nombre[0].toLowerCase()}${G.nombre.slice(1)}</b>. ${G.texto}`}</p><div class="dosbotones"><button class="fuerte" data-a="verLey" data-k="${E.k}" data-v="${E.nivel}"><b>Ver esa norma</b><small>Si la cambias, te lo agradecen</small></button><button data-a="recibir" ${no ? 'disabled' : ''}><b>${no || 'Recibirles en el despacho'}</b><small>${RECIBIR.politica} de política. Ganas tiempo, nada más</small></button></div></section>`;
}
export const bandosDe = (P, k, i) => bandos(P.gustos(k, i));
