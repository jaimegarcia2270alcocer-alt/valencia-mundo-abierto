// La pestaña Albufera de Economía: el agua, quién manda en ella, las barcas y las obras.
import { barra, num, pts } from './formato.js';
import { COMPUERTAS, huecosBarcas, metaAgua, OBRAS, PAJA, pegaBarca, pegaLago, pegaObra, PRECIO_BARCA, PRECIO_LAGO, PRECIOS, VOCES } from '../simulacion/albufera.js';

const comoEsta = (v) => (v > 78 ? 'Se ve el fondo' : v > 60 ? 'Clara' : v > 42 ? 'Turbia' : v > 25 ? 'Verde' : 'Una sopa');
const color = (v) => (v < 38 ? 'mal' : v > 60 ? 'bien' : '');
export function lago(P) {
  const A = P.albufera;
  if (A.mia === null) { const g = pegaLago(P); return `<p class="titular"><b>Se vende un lago</b></p><p>Agua, arrozales, un bosque de pinos, kilómetros de playa y dos pueblos con mucho carácter. En la historia real, una ley de 1911 se lo cedió a Valencia a cambio de dinero, y la entrega no llegó hasta 1927. Aquí se tarda menos porque no hay notario.</p><button data-a="irLago">Ir a verla</button><button class="fuerte" data-a="comprarLago" ${g ? 'disabled' : ''}>${g || `Comprarla: ${pts(PRECIO_LAGO.dinero)} y ${PRECIO_LAGO.puntos} de desarrollo`}</button>`; }
  const meta = metaAgua(P), caben = huecosBarcas(P), gb = pegaBarca(P);
  return `<p class="titular">Agua: <b class="${color(A.agua)}">${comoEsta(A.agua)}</b></p>${barra(A.agua, color(A.agua))}<p class="nota">${meta < A.agua - 4 ? 'Empeora: la ciudad ensucia más de lo que el lago limpia.' : meta > A.agua + 4 ? 'Mejora poco a poco.' : 'Se mantiene.'}</p><button data-a="irLago">Ir al lago</button>
  <h3>Las cuatro voces</h3><div class="grupos uno">${Object.entries(VOCES).map(([k, v]) => `<div><b>${v.nombre}</b><span>${num(A.voz[k])}</span>${barra(A.voz[k], color(A.voz[k]))}<small>Quieren ${v.quiere}.</small></div>`).join('')}</div>
  <h3>Compuertas</h3><p class="nota">Cambiar cuesta 4 de política${A.obras.includes('hierro') ? '' : ', y sin compuertas de hierro se enfadan todos un poco'}.</p>${Object.entries(COMPUERTAS).map(([k, C]) => `<section class="ramo"><h4>${C.nombre}</h4><p>${C.texto}</p><button id="co-${k}" data-a="lagoAjuste" data-k="compuertas" data-v="${k}" ${A.compuertas === k ? 'disabled' : ''}>${A.compuertas === k ? 'Es lo que hay' : 'Cambiar'}</button></section>`).join('')}
  <h3>Barcas <em>${A.barcas} de ${caben}</em></h3><p>${A.barcas ? `Pasean a <b>${num(A.gente)}</b> personas este mes. Entre barcas y pesca entran <b>${pts(A.ingreso)}</b>, y el lago cuesta <b>${pts(A.gasto)}</b>.` : 'Sin barcas, el lago solo se mira. Haz un embarcadero.'}</p>
  <div class="fila"><button data-a="lagoBarca" data-v="1" ${gb ? 'disabled' : ''}>${gb || `Otra barca: ${pts(PRECIO_BARCA)}`}</button><button data-a="lagoBarca" data-v="-1" ${A.barcas ? '' : 'disabled'}>Quitar una</button></div>
  <h4>Precio del paseo</h4><div class="fila">${PRECIOS.map(([n], i) => `<button id="pp-${i}" data-a="lagoAjuste" data-k="precio" data-v="${i}" aria-pressed="${A.precio === i}">${n}</button>`).join('')}</div>
  ${P.anyo() >= 1975 ? `<h4>La paja del arroz</h4>${PAJA.map(([n, t], i) => `<section class="ramo"><p><b>${n}.</b> ${t}</p><button id="pj-${i}" data-a="lagoAjuste" data-k="paja" data-v="${i}" ${A.paja === i ? 'disabled' : ''}>${A.paja === i ? 'Es lo que hay' : 'Cambiar'}</button></section>`).join('')}` : ''}
  <h3>Obras</h3>${Object.entries(OBRAS).filter(([, O]) => !O.desde || P.anyo() >= O.desde - 3).map(([k, O]) => { const g = pegaObra(P, k); return `<section class="ramo"><h4>${O.nombre}<b>${A.obras.includes(k) ? 'Hecho' : pts(O.dinero)}</b></h4><p>${O.texto}${O.mes && !A.obras.includes(k) ? ` Cuesta ${pts(O.mes)} al mes.` : ''}</p>${A.obras.includes(k) ? '' : `<button id="ob-${k}" data-a="lagoObra" data-v="${k}" ${g ? 'disabled' : ''}>${g || `Hacer: ${O.meses} meses${O.puntos ? ` y ${O.puntos} de política` : ''}`}</button>`}</section>`; }).join('')}`;
}
