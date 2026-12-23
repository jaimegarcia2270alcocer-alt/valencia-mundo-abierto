// Las pestañas Vuelos y De fuera de Economía.
import { barra, num, pts } from './formato.js';
import { COMPANIAS, cuesta, huecos, pegaRuta, RUTAS, viajeros } from '../simulacion/aerolineas.js';
import { metaExpats, TRATO } from '../simulacion/expats.js';

export function vuelos(P, elegida) {
  const V = P.vuelos, n = Object.keys(V.rutas).length, h = huecos(P), sel = RUTAS[elegida] ? elegida : null;
  return `<p class="titular"><b>${num(V.gente)}</b> viajeros al mes</p><p class="nota">${n} de ${h} puertas ocupadas. Más puertas, ampliando el aeropuerto en Política, Proyectos. Dejan ${pts(V.turismo)} al mes en turismo${V.coste > 0.5 ? ` y te cuestan ${pts(V.coste)}` : ''}. Las compañías son inventadas.</p>
  <ul class="cuentas rutasaire">${Object.entries(RUTAS).filter(([, R]) => P.anyo() >= R.desde - 6).map(([k, R]) => { const r = V.rutas[k], C = COMPANIAS[r?.con]; return `<li><button id="va-${k}" data-a="verRuta" data-v="${k}" aria-pressed="${k === sel}"><b>${R.nombre}</b><span>${C ? `<i style="background:${C.color}"></i>${C.nombre}` : P.anyo() < R.desde ? `Desde ${R.desde}` : 'Sin vuelo'}</span><em>${r ? `${num(r.gente ?? 0)} viajeros` : ''}</em></button>${r ? barra(r.humor, r.humor < 38 ? 'mal' : r.humor > 60 ? 'bien' : '') : ''}</li>`; }).join('')}</ul>
  ${sel ? `<h3>Quién vuela a ${RUTAS[sel].nombre}</h3>${Object.entries(COMPANIAS).filter(([, C]) => P.anyo() >= C.desde).map(([c, C]) => { const g = pegaRuta(P, sel, c), pide = cuesta(P, sel, c); return `<section class="ramo"><h4><i class="cola" style="background:${C.color}"></i>${C.nombre}<b>${num(viajeros(P, sel, c))} viajeros</b></h4><p>«${C.lema}» ${pide > 0.5 ? `Pide ${pts(pide)} al mes.` : 'No pide dinero.'} ${C.negocio > 1 ? 'Trae negocios a las oficinas.' : C.turista > 1.2 ? 'Trae turistas que gastan.' : C.fia < 0.4 ? 'Mueve a mucha gente, pero se va en cuanto pierde.' : ''}</p><button id="ab-${sel}-${c}" data-a="abrirRuta" data-v="${sel}" data-k="${c}" ${g ? 'disabled' : ''}>${g || 'Darle la ruta: 5 de política'}</button></section>`; }).join('')}${V.rutas[sel] ? `<button data-a="cerrarRuta" data-v="${sel}">Dejar libre esta puerta</button>` : ''}` : '<p class="nota">Toca una ciudad para elegir compañía. La barra es lo contenta que está: si baja mucho, se va.</p>'}`;
}

export function deFuera(P) {
  const X = P.expats, parte = (X.n / Math.max(1, P.pob)) * 100, meta = metaExpats(P);
  return `<p class="titular"><b>${num(X.n)}</b> vecinos con sueldo de fuera</p><p>Son el ${num(parte, 1)} % de la ciudad. Trabajan para empresas de otros países: ocupan piso, gastan en las tiendas y no buscan empleo aquí. ${meta > X.n * 1.05 ? 'Siguen llegando.' : meta < X.n * 0.95 ? 'Se están marchando.' : 'Ni vienen ni se van.'}</p>
  <div class="grupos uno"><div><b>Lo que pagan al Ayuntamiento</b><span>${pts(P.entradas['Vecinos de fuera'] ?? 0)}</span><small>Al mes, además de lo que compran.</small></div><div><b>Lo que suben el alquiler</b><span>+${num((X.alquiler ?? 0) * 100)} %</span>${barra(Math.min(100, (X.alquiler ?? 0) * 500), X.alquiler > 0.08 ? 'mal' : '')}<small>Para todos, también para los de siempre.</small></div></div>
  <p class="nota">Les gustan la calma, la calidad de vida, un aeropuerto grande y los pisos que se puedan pagar. Les espantan los robos.</p>
  <h3>Qué hace el Ayuntamiento</h3>${TRATO.map((T, i) => { const no = T.no?.(P), si = i === X.trato, c = P.pob * T.coste * P.productividad(); return `<section class="ramo"><h4>${T.nombre}<b>${c ? `${pts(c)} al mes` : 'Gratis'}</b></h4><p>${T.texto}</p><button id="tr-${i}" data-a="tratoExpats" data-v="${i}" ${si || no ? 'disabled' : ''}>${si ? 'Es lo que hay' : no || (i ? 'Cambiar: 15 de política' : 'Cambiar')}</button></section>`; }).join('')}`;
}
