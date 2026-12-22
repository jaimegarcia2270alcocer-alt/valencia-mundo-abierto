// Paneles de Orden, Distritos y Futuro, dentro de Política.
import { barra, esc, icono, num, pts } from './formato.js';
import { causas, comoCalle, costeOrden, PALANCAS, tensionCalle } from '../simulacion/orden.js';
import { costeDistritos, MAX_DISTRITOS, NORMAS_DISTRITO, resumen } from '../simulacion/distritos.js';
import { ESTADOS, motivos, PASOS, pegaPaso, UE } from '../simulacion/futuro.js';

const dato = (t, v, s, c = '') => `<div class="dato ${c}"><small>${t}</small><b>${v}</b><span>${s}</span></div>`;
const cuentas = (l) => { const m = Math.max(5, ...l.map(([, v]) => Math.abs(v))); return `<ul class="cuentas">${l.map(([n, v]) => `<li><span>${n}</span>${barra((Math.abs(v) / m) * 100, v > 0 ? 'mal' : 'bien')}<b>${v > 0 ? '+' : '−'}${num(Math.abs(v))}</b></li>`).join('')}</ul>`; };

export function orden(P) {
  const O = P.orden, T = tensionCalle(P);
  return `<div class="datos">${dato('La calle', comoCalle(T), `tensión ${num(T)} de 100`, T > 55 ? 'mal' : T < 30 ? 'bien' : '')}${dato('Delincuencia', num(O.crimen), 'de 0 a 100', O.crimen > 30 ? 'mal' : O.crimen < 15 ? 'bien' : '')}${dato('Desigualdad (Gini)', num(P.vida.gini, 2), P.vida.gini > 0.39 ? 'de aquí sale casi todo' : 'mientras baje, mejor', P.vida.gini > 0.39 ? 'mal' : '')}${dato('Trapos sucios', num(O.abusos), O.abusos > 30 ? 'alguien acabará hablando' : 'lo que podría salir a la luz', O.abusos > 30 ? 'mal' : '')}</div>
  <p class="nota">Cada cambio cuesta 4 puntos de política; tienes ${num(P.influencia)}. Todo junto te cuesta ${pts(costeOrden(P))} al mes.</p>
  <div class="leyes">${Object.entries(PALANCAS).map(([k, D]) => `<section class="${k === 'para' ? 'sucio' : ''}"><h4>${D.nombre}</h4><div class="niveles n${D.niveles.length}">${D.niveles.map(([n, t], i) => `<button id="or-${k}${i}" data-a="orden" data-k="${k}" data-v="${i}" aria-pressed="${O[k] === i}" ${O[k] !== i && P.influencia < 4 ? 'disabled' : ''}><b>${n}</b><span>${t}</span><small>${O[k] === i ? 'En vigor' : D.coste ? `${pts(P.pob * D.coste[i])} al mes` : 'No cuesta dinero'}</small></button>`).join('')}</div></section>`).join('')}</div>
  <p class="real"><b>En la historia real.</b> En la Transición llamaban «incontrolados» a grupos de ultraderecha que pegaban y ponían bombas, casi siempre sin castigo. En Valencia atentaron contra Manuel Sanchis Guarner, a finales de 1978, y contra Joan Fuster, en septiembre de 1981. Los dos sobrevivieron.</p>
  <h3>De dónde sale la delincuencia</h3>${cuentas(causas(P))}`;
}

export function distritos(P, sel) {
  const D = P.distritos.find((d) => d.id === sel) ?? P.distritos[0], r = D && resumen(P, D.id);
  return `<p class="nota">Dibuja un trozo de ciudad y ponle sus propias normas. Lo que no decidas aquí sigue como en el resto. Vigilarlo todo cuesta ${pts(costeDistritos(P))} al mes.</p>
  <div class="fila">${P.distritos.map((d) => `<button id="di-${d.id}" data-a="verDistrito" data-v="${d.id}" aria-pressed="${d === D}"><i class="muestra" style="background:${d.color}"></i>${esc(d.nombre)}</button>`).join('')}${P.distritos.length < MAX_DISTRITOS ? '<button data-a="nuevoDistrito" class="fuerte">Crear un distrito</button>' : ''}</div>
  ${D ? `<section class="distrito"><div class="fila"><input id="nombre-distrito" data-d="${D.id}" value="${esc(D.nombre)}" maxlength="24" aria-label="Nombre del distrito"><button data-a="pintarDistrito" data-v="${D.id}" class="fuerte">Pintar en el mapa</button><button data-a="borrarDistrito" data-v="${D.id}" aria-label="Borrar el distrito">${icono('quitar')}</button></div>
  <div class="datos">${dato('Vecinos', num(r.pob), `en ${num(r.casas)} casas`)}${dato('Trabajan', num(r.puestos), 'en sus tiendas y talleres')}${dato('Calidad de vida', r.pob ? num(r.calidad) : '–', `la ciudad: ${num(P.calidad)}`)}${dato('Tamaño', `${num(r.cuadros * 0.81, 1)} ha`, r.cuadros ? 'pintadas' : 'sin pintar todavía', r.cuadros ? '' : 'mal')}</div>
  <div class="leyes">${Object.entries(NORMAS_DISTRITO).map(([k, N]) => `<section><h4>${N.nombre}</h4><div class="niveles n${N.niveles.length}">${N.niveles.map(([n, t], i) => `<button id="dn-${k}${i}" data-a="normaDistrito" data-d="${D.id}" data-k="${k}" data-v="${i}" aria-pressed="${D.n[k] === i}"><b>${n}</b><span>${t}</span></button>`).join('')}</div></section>`).join('')}</div></section>` : '<p>Todavía no hay ninguno. Prueba con el centro: calles tranquilas y casas bajas.</p>'}`;
}

export function futuro(P, sel) {
  const F = P.futuro, E = ESTADOS[F.estado], R = [...new Set(Object.values(PASOS).map((p) => p.rama))];
  return `<p class="titular">${E.nombre}</p><p class="nota">${E.texto} ${UE[F.ue]}. Todo lo que hay en esta página es inventado.</p>
  <div class="grupos"><div><b>Apoyo a la independencia</b><span>${num(F.soberania)} %</span>${barra(F.soberania)}<small>Hace falta más de la mitad para ganar una consulta.</small></div><div><b>Madrid</b><span>${num(P.madrid)}</span>${barra(P.madrid, P.madrid < 35 ? 'mal' : '')}<small>Sin una buena relación no hay pacto posible.</small></div><div><b>Europa</b><span>${num(P.exterior.europa)}</span>${barra(P.exterior.europa)}<small>Decide si un país nuevo entra o se queda fuera.</small></div></div>
  ${F.paso ? `<div class="enmarcha"><b>${PASOS[F.paso.id].nombre}</b>${barra((F.paso.lleva / PASOS[F.paso.id].meses) * 100, 'bien')}<small>Faltan ${PASOS[F.paso.id].meses - F.paso.lleva} meses</small></div>` : ''}
  <div class="caminos">${R.map((r) => `<section><h4>${r}</h4>${Object.entries(PASOS).filter(([, p]) => p.rama === r).map(([id, p]) => { const g = pegaPaso(P, id); return `<article class="${F.hechos.includes(id) ? 'hecho' : g === 'Elegiste el otro camino' ? 'perdido' : ''}"><b>${p.nombre}</b><p>${p.texto}</p><small>${pts(p.dinero)} · ${p.pol} de política · ${p.meses} meses</small><button id="pa-${id}" data-a="paso2027" data-v="${id}" ${g ? 'disabled' : 'class="fuerte"'}>${g || 'Dar este paso'}</button></article>`; }).join('')}</section>`).join('')}</div>
  <h3>Qué empuja a irse y qué a quedarse</h3>${cuentas(motivos(P))}`;
}
