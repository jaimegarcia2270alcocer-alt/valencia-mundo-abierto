// La pestaña Grandes obras de Economía: elegir quién las hace, ver cómo se encarecen y cortar cintas.
import { barra, num, pts } from './formato.js';
import { CONTRATAS, GRANDES, pegaCinta, pegaGrande, presupuesto } from '../simulacion/grandes.js';

const boton = (P, k) => { const g = pegaCinta(P, k), o = P.grandes.obras[k]; return `<button data-a="cinta" data-v="${k}" ${g ? 'disabled' : ''}>${g || (o.hecho < 1 ? 'Inaugurar ya, así como está' : o.cintas ? 'Inaugurar otra vez' : 'Inaugurar')}</button>`; };
const ver = (k) => `<button data-a="irGrande" data-v="${k}">Ir a verla</button>`;
export function grandes(P) {
  const T = P.grandes, turno = (k) => (!T.obras[k] ? 1 : T.obras[k].hecho < 1 ? 0 : 2), filas = Object.entries(GRANDES).sort(([a], [b]) => turno(a) - turno(b)).map(([k, G]) => {
    const o = T.obras[k]; if (!o && P.anyo() < G.desde - 6) return '';
    if (o?.hecho >= 1) return `<section class="ramo"><h4>${G.nombre}<b>Hecha</b></h4><p>Se dijo <b>${pts(G.coste)}</b> y costó <b class="${o.pagado > G.coste * 1.1 ? 'mal' : ''}">${pts(o.pagado)}</b>. Mantenerla: ${pts(G.mes * (1 + 0.12 * o.mal))} al mes.${o.mal ? ` Tiene ${o.mal} ${o.mal === 1 ? 'defecto' : 'defectos'}.` : ''} Cintas cortadas: ${o.cintas}.</p><div class="fila">${boton(P, k)}${ver(k)}</div></section>`;
    if (o) { const va = presupuesto(P, k); return `<section class="ramo"><h4>${G.nombre}<b class="${o.quieta ? 'mal' : ''}">${o.quieta ? 'Parada' : T.pide === k ? 'Espera tu decisión' : `${num(o.hecho * 100)} %`}</b></h4>${barra(o.hecho * 100, o.quieta ? 'mal' : 'bien')}<p>Ahora toca: ${G.fases[Math.min(o.fase, G.fases.length - 1)]}. Se dijo <b>${pts(G.coste)}</b>; va por <b class="${va > G.coste * 1.1 ? 'mal' : ''}">${pts(va)}</b> y llevas pagados ${pts(o.pagado)}.${o.quieta ? ` Lleva ${o.parada} meses sin moverse y afea la ciudad.` : ''} La hace: ${CONTRATAS[o.contrata].nombre.toLowerCase()}.</p><div class="fila"><button data-a="pararGrande" data-v="${k}">${o.quieta ? 'Volver al trabajo' : 'Parar la obra'}</button>${boton(P, k)}${ver(k)}</div></section>`; }
    const g = pegaGrande(P, k);
    return `<section class="ramo"><h4>${G.nombre}<b>${pts(G.coste)}</b></h4><p>${G.texto}</p><p class="nota">${G.real}</p><p>Unos ${G.meses} meses. Después, ${pts(G.mes)} al mes.${G.m.turismo ? ` Turismo +${G.m.turismo}.` : ''}</p>${g ? `<p class="nota"><b>${g}.</b></p>` : `<div class="fila">${Object.entries(CONTRATAS).map(([c, C]) => `<button data-a="grande" data-v="${k}" data-k="${c}" title="${C.texto}">${C.nombre}: ${pts(G.coste * C.precio)}</button>`).join('')}</div>`}</section>`;
  }).join('');
  return `<p class="titular">Este mes: <b>${T.gasto > 0.5 ? pts(T.gasto) : 'nada'}</b></p><p>Van en el cauce viejo, de una en una, y se pagan mes a mes. Al acabar cada fase alguien tendrá algo que contarte.</p>${Object.values(T.obras).some((o) => o.hecho < 1) ? '' : `<h3>Quién las hace</h3>${Object.values(CONTRATAS).map((C) => `<p><b>${C.nombre}.</b> ${C.texto}</p>`).join('')}`}<h3>Las obras</h3>${filas}`;
}
