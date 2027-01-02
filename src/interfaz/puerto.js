// Panel del puerto: cuánta mercancía hay, cuánta cabe, qué lo frena, la siguiente obra, el camino de los camiones y las salidas de la Zona.
import { marchaDe, SITIOS } from '../simulacion/sitios.js';
import { barra, num, pts } from './formato.js';
import { foto, pintado } from './arte.js';
import { capacidad, LINEA, MERCADOS, pegaLinea } from '../simulacion/comercio.js';
import { TIPOS } from '../simulacion/red.js';
import { aforo, AGUANTA, abierto, ETAPA, ETAPAS, gastoPuerto, mercancia, obraCamino, pegaCamino, pegaEtapa, pideEtapa, propia, PUERTA, puertoDe, siguienteEtapa, tasas, topeLineas } from '../simulacion/puerto.js';

const cuadro = (t, v, nota, clase = '') => `<div class="dato ${clase}"><small>${t}</small><b>${v}</b><span>${nota}</span></div>`;
const FRENA = { via: ['El camino de tierra adentro', 'Los barcos descargan, pero los camiones no dan abasto. Ensancha la carretera o lleva el tren.'], sitio: ['El sitio para guardar', 'El patio se llena antes de que salga la carga. Hace falta la siguiente obra.'], muelle: ['Los muelles y las grúas', 'Hay camino y hay sitio: faltan muelles. Hace falta la siguiente obra.'] };

const ancha = (P, k) => { const o = obraCamino(P, k), pega = pegaCamino(P, k); return o ? `<button class="mas" data-a="caminoPuerto" data-v="${k}" ${pega ? 'disabled' : ''}>${pega || `Ensanchar a ${TIPOS[o.a].nombre.toLowerCase()} hasta la ciudad: ${pts(o.dinero)}`}</button>` : ''; };
/** Las entradas y salidas de la Zona: por dónde va cada camión. */
export function salidas(P) {
  const A = P.accesos; if (!A?.salidas?.length) return ''; const pu = A.puerto, fila = (q) => { const [c, t] = !q.llega ? ['mal', 'Sin carretera desde tu ciudad'] : q.lleno > 1 ? ['mal', 'Atascada'] : q.lleno > 0.75 ? ['', 'Muy cargada'] : ['bien', 'Va bien']; return `<li class="${c}"><b>${q.nombre}</b><span>Hacia ${q.lleva}. ${t}</span><em>${num(q.llega ? q.camiones : 0)}</em><button data-a="verSitio" data-v="${Math.round(q.x)},${Math.round(q.y)}">Ver</button>${q.llega && q.k && q.lleno > 0.75 ? ancha(P, q.k) : ''}</li>`; };
  return `<h3>Entradas y salidas <em>camiones al día</em></h3><p class="nota">Todo lo que entra o sale de la Zona en camión pasa por una de estas puertas. Si una calle no llega hasta ellas, por ahí no pasa nada.</p>
  <ul class="puertas">${A.salidas.map(fila).join('')}${P.abierto('puerto') ? fila({ nombre: 'Puerto', lleva: 'los barcos', llega: pu.llega, camiones: abierto(P) ? pu.camiones : 0, lleno: pu.llega ? propia(P) / pu.aguanta : 0, x: PUERTA[0], y: PUERTA[1] }) : ''}</ul>${sitios(P)}`;
}

/** El aeropuerto y la estación que has colocado: si les llega calle y si la plantilla tiene dónde aparcar. */
function sitios(P) {
  return ['aeropuerto', 'trengrau'].filter((k) => P.sitios[k]).map((k) => { const M = marchaDe(P, k), obra = P.enCurso?.id === k;
    return `<section class="medio"><h4>${pintado(k === 'aeropuerto' ? 'avion' : 'tren')}${SITIOS[k].nombre}<b class="${M.v < 0.6 ? 'mal' : ''}">${obra ? 'en obras' : `al ${num(M.v * 100)} %`}</b></h4>${barra(M.v * 100, M.v < 0.6 ? 'mal' : 'bien')}
    <p>${!M.llega ? 'No le llega ninguna calle desde tu ciudad: así no funciona. Hazla con Calles hasta su entrada.' : `Le llega ${TIPOS[M.tipo].nombre.toLowerCase()}${M.tipo ? '' : ', y por un camino de tierra se va despacio'}.`} Aparcamiento para la plantilla: ${num(M.hay)} de ${num(M.pide)} plazas.</p>
    <p class="fila"><button data-a="verSitio" data-v="${Math.round(M.x)},${Math.round(M.y)}">Ver la entrada</button>${M.hay < M.pide ? `<button data-a="colocar" data-v="parking" data-k="${k}">Poner aparcamiento</button>` : ''}</p></section>`; }).join('');
}

function camino(P) {
  const a = P.accesos?.puerto; if (!a) return '';
  if (!a.llega) return `<section class="medio"><h4>${pintado('camion')}El camino al puerto<b class="mal">no llega</b></h4><p>Ninguna calle une tu ciudad con la puerta de camiones. Hazla con Calles, hasta la garita azul.</p><button data-a="verSitio" data-v="${PUERTA}">Ver la puerta</button></section>`;
  const t = propia(P), v = (t / a.aguanta) * 100, o = obraCamino(P), pega = pegaCamino(P);
  return `<section class="medio"><h4>${pintado('camion')}El camino al puerto<b class="${v > 90 ? 'mal' : ''}">${num(v)} %</b></h4>${barra(v, v > 90 ? 'mal' : 'bien')}<p>${num(t)} de ${num(a.aguanta)} toneladas al mes. Son ${num(a.metros / 1000, 1)} km y lo más estrecho es ${TIPOS[a.tipo].nombre.toLowerCase()}.${o ? ` Con ${TIPOS[o.a].nombre.toLowerCase()} cabrían ${num(AGUANTA[o.a])}.` : ''}</p>${o ? `<button data-a="caminoPuerto" ${pega ? 'disabled' : ''}>${pega || `Ensancharlo entero: ${pts(o.dinero)}`}</button>` : ''}</section>`;
}

function lineas(P) {
  const U = P.uso, tope = topeLineas(P), hay = Object.values(P.comercio.lineas).reduce((a, b) => a + b, 0);
  return `<section class="medio"><h4>${pintado('barco')}Líneas de barco<b>${hay} de ${tope}</b></h4><p>Poner un barco cuesta ${pts(LINEA.dinero)} y ${pts(LINEA.mes * P.mod('flete', 1))} al mes. Cada muelle admite los suyos.</p>
  ${Object.entries(MERCADOS).filter(([, M]) => M.medios.barco).map(([m, M]) => { const n = P.comercio.lineas[m] ?? 0, c = capacidad(P, 'barco', m), u = U.barcos[m] ?? 0; return `<div class="barcos"><span><b>${M.nombre}</b><small>${n ? `${num(u)} de ${num(c)} t` : u > 0.5 ? `${num(u)} t en barcos de paso` : 'sin línea'}</small></span>${barra((u / c) * 100, n && u / c < 0.3 ? 'mal' : 'bien')}<button id="li-${m}-" data-a="linea" data-v="${m}" data-k="-1" ${n ? '' : 'disabled'} aria-label="Quitar un barco a ${M.nombre}">−</button><b>${n}</b><button id="li-${m}" data-a="linea" data-v="${m}" data-k="1" ${pegaLinea(P, m) ? 'disabled' : ''} aria-label="Poner un barco a ${M.nombre}">+</button></div>`; }).join('')}</section>`;
}

function obra(P) {
  const Q = puertoDe(P), e = siguienteEtapa(P), pega = pegaEtapa(P), pide = pideEtapa(e), va = pide ? (P.pib / pide) * 100 : 100, mas = (v, u) => (v > 0 ? `+${num(v)} ${u}` : v < 0 ? `−${num(-v)} ${u}` : ''), da = [mas(e.mueve, 't al mes'), e.cabe ? mas(e.cabe, 't guardadas') : '', e.barcos ? mas(e.barcos, e.barcos === 1 ? 'línea' : 'líneas') : ''].filter(Boolean);
  if (Q.obra) return `<section class="medio obra"><h4>${pintado('grua')}En obras: ${(ETAPA[Q.obra.id] ?? e).nombre}<b>${Q.obra.queda} ${Q.obra.queda === 1 ? 'mes' : 'meses'}</b></h4>${barra((1 - Q.obra.queda / Q.obra.de) * 100, 'bien')}<p>${(ETAPA[Q.obra.id] ?? e).da}</p></section>`;
  return `<section class="medio obra"><h4>${pintado('grua')}${e.nombre}</h4><p>${e.da}</p><p class="nota">En la realidad: ${e.real[0].toLowerCase()}${e.real.slice(1)}.</p><p class="gana">${da.map((d) => `<span>${d}</span>`).join('')}</p>
  ${pide ? `${barra(va, va >= 100 ? 'bien' : '')}<p>PIB: <b>${pts(P.pib * 1000)}</b> de ${pts(pide * 1000)}${va < 100 ? '. Crece la ciudad y crece el puerto.' : '. Ya llegas.'}</p>` : ''}
  <button class="fuerte" data-a="etapaPuerto" ${pega ? 'disabled' : ''}>${pega && !pega.startsWith('Te falta') ? pega : `${e.id === 'puerta' ? 'Pagar y abrir' : 'Empezar la obra'}: ${pts(e.dinero)}${pega ? '. Te falta dinero' : e.meses ? `, ${e.meses} meses` : ''}`}</button></section>`;
}

export function puerto(P) {
  const Q = puertoDe(P), si = abierto(P), A = aforo(P), t = mercancia(P), f = FRENA[A.frena], lleno = A.cabe ? (Q.hay / A.cabe) * 100 : 0, usa = A.uso * 100, gana = tasas(P) - gastoPuerto(P);
  return `${foto('puerto') ? `<figure class="cabecera"><img src="${foto('puerto')}" alt="El puerto de Valencia en 1909"><figcaption>El puerto de Valencia, 1909</figcaption></figure>` : ''}
  ${si ? `<div class="datos">${cuadro('Pasa al mes', `${num(t)} t`, `de ${num(A.tope)} posibles`, usa > 92 ? 'mal' : '')}${cuadro('En el patio', `${num(Q.hay)} t`, `caben ${num(A.cabe)}`, lleno > 88 ? 'mal' : '')}${cuadro('Deja al mes', pts(gana, true), 'tasas menos gasto', gana >= 0 ? 'bien' : 'mal')}</div>
  <div class="llenos"><label>Movimiento ${barra(usa, usa > 92 ? 'mal' : 'bien')}</label><label>Patio ${barra(lleno, lleno > 88 ? 'mal' : 'bien')}</label></div>
  <p class="pide"><b>Lo que frena: ${f[0].toLowerCase()}.</b> ${f[1]}</p>${Q.paso > 5 ? `<p class="nota">De eso, ${num(Q.paso)} toneladas solo cambian de barco: no pisan la ciudad, pero pagan.</p>` : ''}` : '<p class="pide"><b>El puerto ya está hecho, pero cerrado.</b> Paga la puerta de camiones y funciona el mismo día.</p>'}
  <div class="fila"><button data-a="verSitio" data-v="${PUERTA}">Ver la puerta</button><button data-a="verPuerto">Ver el puerto entero</button></div>
  <h3>Siguiente obra</h3>${obra(P)}<h3>Por tierra</h3>${camino(P)}${si ? `<h3>Por mar</h3>${lineas(P)}` : ''}${salidas(P)}
  <h3>Todas las obras</h3><ol class="etapas">${ETAPAS.map((e) => { const h = Q.hechas.includes(e.id), o = Q.obra?.id === e.id; return `<li class="${h ? 'si' : o ? 'va' : ''}"><b>${e.nombre}</b><span>${e.real}</span><em>${h ? 'Hecho' : o ? 'En obras' : pideEtapa(e) ? `PIB ${pts(pideEtapa(e) * 1000)}` : ''}</em></li>`; }).join('')}</ol><p class="nota">El PIB que pide cada obra sigue al de verdad: cuanto más producía España el año en que se hizo el muelle real, más tienes que producir tú. Como tu ciudad parte de cero y crece más deprisa, las cifras se han estirado: son aproximadas.</p>`;
}
