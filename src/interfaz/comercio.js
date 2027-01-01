// Paneles de comercio, rutas, comarcas, nivel de vida y empresas. Devuelven HTML a partir de la partida.
import { magnates } from './periodico.js';
import { barra, enEuros, grafica, kilo, motivos, num, pts } from './formato.js';
import { pintado } from './arte.js';
import { EUROPA } from './europa.js';
import { BIENES } from '../simulacion/economia.js';
import { ARANCEL_MAX, arancelDe, capacidad, CLASE, CLASES_ARANCEL, COMARCAS, costeLineas, hayTren, LINEA, MEDIOS, MERCADOS, NIVEL_COMARCA, pegaComarca, pegaLinea, pegaPlaya, pegaTratado, PLAYA, TRATADO } from '../simulacion/comercio.js';
import { comoVive } from '../simulacion/vida.js';
import { NIVELES } from '../simulacion/trabajo.js';
import { causaCalle, motivosCalle } from '../simulacion/motivos.js';
import { PETICIONES } from '../simulacion/lucha.js';
import { EMPRESAS, pegaEmpresa } from '../simulacion/empresas.js';

const COLOR = { camion: '#e0a02c', tren: '#c65a3c', barco: '#58a6c9', avion: '#c9c2a4' };
const linea = (P, i, t, f = (v) => v) => grafica(P.historia.map((h) => h[i]).filter((v) => v !== undefined).map(f), t);
const dosis = (v) => (v < 0.5 ? '–' : num(v, v < 10 ? 1 : 0));
/** Un dato grande con su explicación, para leer de un vistazo. */
const dato = (t, v, nota, clase = '') => `<div class="dato ${clase}"><small>${t}</small><b>${v}</b><span>${nota}</span></div>`;
export const pesos = (P) => { const U = P.uso, s = U.camion + U.tren + U.barco + U.avion || 1; return Object.keys(MEDIOS).filter((k) => U[k] > 0.5).map((k) => [k, U[k], (U[k] / s) * 100]); };

export function comercio(P) {
  const B = Object.entries(BIENES).map(([k, b]) => ({ k, b, c: P.comercioExterior[k] })).filter((x) => x.c), dif = P.exporta - P.importa, d = P.demanda.comercio, D = P.despensa() * 100, puede = P.abierto('rutas');
  return `<div class="datos">${dato(dif >= 0 ? 'Ganancia con fuera' : 'Se va fuera', pts(Math.abs(dif)), 'al mes', dif >= 0 ? 'bien' : 'mal')}${dato('Se vende fuera', pts(P.exporta), 'exportaciones')}${dato('Se compra fuera', pts(P.importa), 'importaciones')}${dato('Comida propia', `${num(D)} %`, D < 40 ? 'dependes de otros' : D < 85 ? 'a medias' : 'te sobra', D < 40 ? 'mal' : D > 85 ? 'bien' : '')}</div>
  <p class="nota">Es dinero de empresas y llauradors, no tuyo. A ti te llega por los impuestos, el puerto y la aduana.</p>
  <h3>Producto a producto <em>toneladas al mes</em></h3>
  <div class="tabla"><table class="bienes"><thead><tr><th>Producto</th><th>Hecho aquí</th><th>Gastado</th><th>Llega</th><th>Sale</th><th>El kilo</th>${puede ? '<th>Vender fuera</th>' : ''}</tr></thead><tbody>${B.map(({ k, b, c }) => { const q = P.precios[k] / b.base, casa = P.comercio.casa.includes(k); return `<tr class="${c.sale > c.llega ? 'va' : c.llega > 1 && !b.fuera ? 'falta' : ''}"><td>${b.nombre}</td><td>${dosis(c.hace)}</td><td>${dosis(c.pide)}</td><td>${dosis(c.llega)}</td><td>${dosis(c.sale)}</td><td class="${q > 1.08 ? 'sube' : q < 0.85 ? 'baja' : ''}">${kilo(P.precios[k])}</td>${puede ? `<td>${b.fuera ? '' : `<button id="ca-${k}" data-a="reservar" data-v="${k}" aria-pressed="${casa}">${casa ? 'No' : 'Sí'}</button>`}</td>` : ''}</tr>`; }).join('')}</tbody></table></div>
  <p class="nota">En amarillo, lo que se vende bien fuera. En rojo, lo que falta aquí.${puede ? ' Si dices que no a vender fuera algo, baja su precio en casa y se enfada quien lo produce.' : ''}</p>
  ${P.abierto('aranceles') ? `<h3>Aranceles <em>${pts(P.entradas.Aduana ?? 0)} al mes</em></h3><p class="nota">Un impuesto a lo que entra. Lo paga quien compra, y los demás países responden cobrándote más a ti.</p>${Object.entries(CLASES_ARANCEL).map(([k, [n, t]]) => `<label class="impuesto"><span>${n}</span><input type="range" id="ar-${k}" data-arancel="${k}" min="0" max="${ARANCEL_MAX}" step="5" value="${P.comercio.aranceles[k]}"><output>${P.comercio.aranceles[k]} %</output></label><p class="nota">${t}</p>`).join('')}` : ''}
  ${linea(P, 6, `Ventas fuera, en miles de ${enEuros() ? 'euros' : 'pesetas'}`, (v) => (enEuros() ? v * 0.235 : v))}${linea(P, 7, `Compras fuera, en miles de ${enEuros() ? 'euros' : 'pesetas'}`, (v) => (enEuros() ? v * 0.235 : v))}
  <h3>Tiendas de la Zona</h3><p>${num(P.cuenta.comercio)} puestos en comercios. ${d > 25 ? 'Faltan tiendas: la gente compra lejos.' : d < -25 ? 'Hay demasiadas tiendas y venden poco.' : 'Hay las tiendas que hacen falta.'}</p>`;
}

/** Mapa de Europa con lo que sale de la Zona: el grosor es la carga y el color, el medio. */
function mapaRutas(P) {
  const { w, h, sitio, paises } = EUROPA, por = {}, [zx, zy] = sitio.zona;
  for (const v of P.ventas) { const k = `${v.m}|${v.k}`; por[k] = (por[k] ?? 0) + v.t; }
  const max = Math.max(60, ...Object.values(por)), vende = Object.fromEntries(Object.keys(MERCADOS).map((m) => [m, P.ventas.filter((v) => v.m === m).reduce((s, v) => s + v.dinero, 0)]));
  const curva = (m, k) => { // el barco sale por mar; camión y tren suben por tierra
    const [x, y] = sitio[m];
    if (k === 'barco') return m === 'medit' ? `M${zx} ${zy}Q${(zx + x) / 2} ${zy + 14} ${x} ${y}` : m === 'francia' ? `M${zx} ${zy}Q${zx + 70} ${zy - 10} ${zx + 92} ${zy - 78}` : `M${zx} ${zy}C${zx + 25} ${zy + 60} ${zx - 60} ${zy + 82} ${zx - 118} ${zy + 74}S${zx - 215} ${zy - 20} ${m === 'eeuu' ? `${x} ${y}` : `${zx - 190} ${zy - 95}S${x - 70} ${y + 45} ${x + (m === 'alemania' ? -30 : 0)} ${y + (m === 'alemania' ? -32 : 22)}`}`;
    const g = k === 'tren' ? 16 : k === 'avion' ? -40 : 0; return `M${zx} ${zy}Q${(zx + x) / 2 + 26 + g} ${(zy + y) / 2 + g / 2} ${x} ${y}`;
  };
  return `<figure class="rutas"><svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Mapa de Europa con las rutas de comercio"><rect width="${w}" height="${h}" class="mar"/><path d="${paises.otros}" class="otros"/>${Object.entries(paises).filter(([k]) => k !== 'otros').map(([k, d]) => `<path d="${d}" class="pais" style="--f:${Math.min(1, vende[k] / Math.max(1, P.exporta) * 1.6).toFixed(2)}"/>`).join('')}
  ${Object.entries(por).filter(([, t]) => t > 0.5).map(([q, t]) => { const [m, k] = q.split('|'); return `<path d="${curva(m, k)}" class="ruta" stroke="${COLOR[k]}" stroke-width="${(1.6 + 6 * Math.sqrt(t / max)).toFixed(1)}"/>`; }).join('')}
  <circle cx="${zx}" cy="${zy}" r="6.500" class="zona"/><text x="${zx + 11}" y="${zy + 17}" class="tuya">La Zona</text>
  ${Object.entries(MERCADOS).map(([m, M]) => { const [x, y] = sitio[m], a = m === 'eeuu'; return `<text x="${a ? 10 : x}" y="${y - 6}" text-anchor="${a ? 'start' : 'middle'}">${a ? '← EE. UU.' : m === 'espana' ? 'España' : m === 'medit' ? 'Mediterráneo' : M.nombre}</text><text x="${a ? 10 : x}" y="${y + 11}" text-anchor="${a ? 'start' : 'middle'}" class="vale">${vende[m] > 0.5 ? pts(vende[m]) : 'nada'}</text>`; }).join('')}</svg>
  <figcaption>${Object.entries(MEDIOS).map(([k, M]) => `<span><i style="background:${COLOR[k]}"></i>${M.nombre}</span>`).join('')}</figcaption></figure>`;
}

export function rutas(P) {
  const U = P.uso, cam = capacidad(P, 'camion'), lleno = (U.camion / cam) * 100, puerto = P.abierto('puerto'), lista = [...P.ventas].filter((v) => v.t > 0.5).sort((a, b) => b.dinero - a.dinero);
  return `${mapaRutas(P)}
  <h3>Qué va adónde</h3><ul class="envios">${lista.slice(0, 9).map((v) => `<li><i style="background:${COLOR[v.k]}"></i><b>${BIENES[v.b].nombre}</b><span>${MERCADOS[v.m].nombre}, en ${MEDIOS[v.k].nombre.toLowerCase()}</span><em>${num(v.t)} t</em><strong>${pts(v.dinero)}</strong></li>`).join('') || '<li>Todavía no sale nada. Hacen falta huerta y talleres.</li>'}</ul>
  <p class="nota">Cada empresa elige la salida que más dinero le deja, después de pagar viaje y aduana. Tú cambias las cuentas: vías, barcos y acuerdos.</p>
  <h3>Medios</h3>
  <section class="medio"><h4>${pintado('camion')}Camiones<b class="${lleno > 95 ? 'mal' : ''}">${num(lleno)} %</b></h4>${barra(lleno, lleno > 95 ? 'mal' : 'bien')}<p>${num(U.camion)} de ${num(cam)} toneladas al mes, contando lo que entra. ${lleno > 100 ? 'No dan más: todo cuesta más caro.' : MEDIOS.camion.texto}</p><button data-a="playa" ${pegaPlaya(P) ? 'disabled' : ''}>${P.comercio.playa >= 3 ? 'No caben más playas' : pegaPlaya(P) || `Hacer una ${PLAYA.nombre.toLowerCase()}: ${pts(PLAYA.dinero[P.comercio.playa])}`}</button></section>
  <section class="medio"><h4>${pintado('tren')}Tren<b>${hayTren(P, 'espana') || hayTren(P, 'francia') ? `${num(U.tren)} t` : 'sin vía'}</b></h4><p>${hayTren(P, 'espana') ? `Llega a España${hayTren(P, 'francia') ? ', Francia y Alemania' : ''}. ${MEDIOS.tren.texto}` : P.abierto('tren') ? 'Falta la vía. Está en Política, Proyectos.' : 'Todavía no toca.'}</p></section>
  <section class="medio"><h4>${pintado('barco')}Líneas de barco<b>${num(U.barco)} t</b></h4><p>${MEDIOS.barco.texto} ${puerto ? `Abrir una línea cuesta ${pts(LINEA.dinero)} y ${pts(LINEA.mes * P.mod('flete', 1))} al mes; lleva ${LINEA.carga} toneladas.` : 'Ahora solo cargas en los barcos que pasan.'}</p>
  ${puerto ? Object.entries(MERCADOS).filter(([, M]) => M.medios.barco).map(([m, M]) => { const n = P.comercio.lineas[m] ?? 0, c = capacidad(P, 'barco', m), u = U.barcos[m] ?? 0; return `<div class="barcos"><span><b>${M.nombre}</b><small>${n ? `${num(u)} de ${num(c)} t` : u > 0.5 ? `${num(u)} t en barcos de paso` : 'sin línea'}</small></span>${barra((u / c) * 100, n && u / c < 0.3 ? 'mal' : 'bien')}<button id="li-${m}-" data-a="linea" data-v="${m}" data-k="-1" ${n ? '' : 'disabled'} aria-label="Quitar un barco a ${M.nombre}">−</button><b>${n}</b><button id="li-${m}" data-a="linea" data-v="${m}" data-k="1" ${pegaLinea(P, m) ? 'disabled' : ''} aria-label="Poner un barco a ${M.nombre}">+</button></div>`; }).join('') : ''}</section>
  ${P.hechos.includes('aeropuerto') ? `<section class="medio"><h4>${pintado('avion')}Avión<b>${num(U.avion, 1)} t</b></h4><p>${MEDIOS.avion.texto}</p></section>` : ''}
  ${costeLineas(P) ? `<p class="nota">Barcos y playas cuestan ${pts(costeLineas(P))} al mes.</p>` : ''}`;
}

export function comarcas(P) {
  const huecos = { n: 'grid-area:n', s: 'grid-area:s', o: 'grid-area:o', no: 'grid-area:no' };
  return `<p class="nota">Pagas caminos, acequias y almacenes. A cambio, su cosecha llega a tu ciudad y tú te quedas una pequeña parte.</p>
  <div class="comarcas">${Object.entries(COMARCAS).map(([k, C]) => { const n = P.comercio.comarcas[k], g = pegaComarca(P, k); return `<section class="comarca c-${k}" style="${huecos[C.sitio]}"><h4>${C.nombre}<small>${C.donde}</small></h4><p>${C.texto}</p><p class="nivel">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= n ? 'si' : ''}"></i>`).join('')}<b>${NIVEL_COMARCA.nombres[n]}</b></p><ul>${Object.entries(C.da).map(([b, v]) => `<li>${BIENES[b].nombre}: <b>${num(NIVEL_COMARCA.carga[n] * v)} t</b>${n < 5 ? ` → ${num(NIVEL_COMARCA.carga[n + 1] * v)} t` : ''}</li>`).join('')}</ul><button id="co-${k}" data-a="comarca" data-v="${k}" ${g ? 'disabled' : ''}>${n >= 5 ? g : `<b>${NIVEL_COMARCA.nombres[n + 1]}</b><small>${pts(NIVEL_COMARCA.dinero[n + 1])} y ${NIVEL_COMARCA.puntos[n + 1]} de desarrollo${g ? `. ${g}` : ''}</small>`}</button></section>`; }).join('')}<div class="tuya" style="grid-area:c">${pintado('casas')}<b>Tu ciudad</b><span>${num(P.despensa() * 100)} % de la comida es de aquí</span></div></div>
  <h3>Dentro de tu terreno</h3><p>La tierra tampoco es igual en todas partes: hasta un 60 % más de verdura al norte, de arroz al sur y de naranja al oeste. Al elegir Zonas y Huerta se pinta en el mapa.</p>`;
}

export function vida(P) {
  const V = P.vida, L = P.lucha, gini = V.gini;
  return `<div class="datos">${dato('Sueldo mediano', pts(V.mediana), 'la mitad cobra menos')}${dato('Sueldo real', pts(V.real), 'descontando los precios')}${dato('Coste de la vida', num(V.coste), '100 = enero de 1964', V.coste > 125 ? 'mal' : V.coste < 105 ? 'bien' : '')}${dato('Reparto (Gini)', num(gini, 2), gini > 0.43 ? 'muy desigual' : gini > 0.36 ? 'desigual' : 'bastante repartido', gini > 0.43 ? 'mal' : gini < 0.34 ? 'bien' : '')}${dato('No llegan a fin de mes', `${num(V.ahogo)} %`, 'de las familias', V.ahogo > 20 ? 'mal' : V.ahogo < 7 ? 'bien' : '')}</div>
  <p class="nota">El Gini va de 0, todos igual, a 1, uno se lo queda todo. En la España de 1964 rondaba 0,38.</p>
  <p class="pide"><b>${V.ahogo < 10 ? 'En general se vive bien.' : V.ahogo < 20 ? 'La mayoría vive bien, pero no todos.' : V.ahogo < 35 ? 'Hay mucha gente apurada.' : 'Se vive mal.'}</b> ${num(100 - V.ahogo)} de cada 100 familias llegan a fin de mes y ${num(V.ahogo)} no.</p>
  <h3>Cómo vive cada familia</h3><div class="familias">${NIVELES.map((n, l) => { const g = P.gastoDe(l), t = V.gasto[l], e = V.entra[l], m = Math.max(t, e); return `<section><h4>${n.nombre}<em>${num(P.cuenta.gente[l])} vecinos</em></h4><p class="dice">${comoVive(P, l)}</p>${V.apuro && V.apuro[l] >= 1 ? `<p class="nota">Eso es la familia media. ${num(V.apuro[l])} de cada 100 no llegan: les falta un sueldo o cobran poco.</p>` : ''}<div class="reparto" role="img" aria-label="En qué se va el dinero">${Object.entries(g).map(([k, v], i) => `<i class="g${i}" style="width:${(v / m) * 100}%" title="${k}: ${pts(v)}"></i>`).join('')}${e > t ? `<i class="queda" style="width:${((e - t) / m) * 100}%"></i>` : ''}</div><dl><dt>Entra en casa</dt><dd>${pts(e)}</dd>${Object.entries(g).map(([k, v], i) => `<dt><i class="g${i}"></i>${k}</dt><dd>${pts(v)}</dd>`).join('')}<dt>${e >= t ? 'Queda' : 'Falta'}</dt><dd class="${e >= t ? 'bien' : 'mal'}">${pts(Math.abs(e - t))}</dd></dl><small>El alquiler se lleva el ${num(V.alquiler[l])} %.</small></section>`; }).join('')}</div>
  ${P.abierto('sindicatos') ? `<h3>La calle</h3><div class="grupos uno"><div><b>Malestar</b><span>${num(L.malestar)}</span>${barra(L.malestar, L.malestar > 50 ? 'mal' : '')}<small>${causaCalle(P).pasa ? `${causaCalle(P).dice} Se irá pasando solo.` : `Lo que más pesa: ${causaCalle(P).dice}`}</small></div><div><b>Organizados</b><span>${num(L.organizados)} %</span>${barra(L.organizados)}<small>${['Solo el sindicato vertical es legal; los otros se reúnen a escondidas.', 'Se tolera que se reúnan.', 'Hay sindicatos libres: piden antes de estallar.'][P.leyes.sindicatos]}</small></div></div>
  <h4 class="sub">Qué sube y qué baja el malestar</h4>${motivos(motivosCalle(P), true)}${L.promesas.length ? `<h4 class="sub">Lo que has prometido</h4><ul class="promesas">${L.promesas.map((p) => `<li><b>${PETICIONES[p.que].nombre}</b><span>Toca ${PETICIONES[p.que].pide}.</span><em class="${p.quedan < 4 ? 'mal' : ''}">${p.quedan} ${p.quedan === 1 ? 'mes' : 'meses'}</em></li>`).join('')}</ul>` : ''}<p class="nota">Promesas cumplidas: ${L.cumplidas}. Rotas: ${L.rotas}.</p>` : ''}
  ${linea(P, 10, `Sueldo real al mes, en ${enEuros() ? 'euros de 2026' : 'pesetas de 1964'}`, (v) => (enEuros() ? v * 0.235 : v))}${linea(P, 12, 'Coste de la vida, 100 al empezar')}
  <h3>¿Euros o pesetas?</h3><div class="fila"><button data-a="moneda" data-v="eur" aria-pressed="${enEuros()}">Euros de 2026</button><button data-a="moneda" data-v="pts" aria-pressed="${!enEuros()}">Pesetas de 1964</button></div>
  <p class="nota">Mil pesetas de 1964 compraban lo que hoy unos 235 euros, según el índice de precios. Todas las cantidades del juego están a precios de 1964 para que se puedan comparar.</p>`;
}

export function empresas(P) {
  const hechas = Object.entries(EMPRESAS).filter(([k]) => P.empresas.includes(k)), otras = Object.entries(EMPRESAS).filter(([k]) => !P.empresas.includes(k)), ficha = ([k, E]) => { const g = pegaEmpresa(P, k), ya = P.empresas.includes(k); return `<section class="empresa ${ya ? 'ya' : ''}"><small class="${E.tipo}">${E.tipo === 'real' ? 'Empresa real' : 'Inventada'}</small><h4>${E.nombre}<em>${E.dueno}</em></h4><p>${E.texto}</p><p class="efecto">${E.efecto}</p>${E.real ? `<p class="real">${E.real}</p>` : ''}${ya ? '' : `<button id="em-${k}" data-a="empresa" data-v="${k}" ${g ? 'disabled' : ''}>${g || `Traerla: ${pts(E.dinero)} y 6 de desarrollo`}</button>`}</section>`; };
  return `${magnates(P)}<p class="nota">Cada una se queda para siempre. De las reales solo se cuentan hechos documentados; lo que hacen aquí es inventado.</p>${otras.map(ficha).join('')}${hechas.length ? `<h3>Ya están en la Zona</h3>${hechas.map(ficha).join('')}` : ''}`;
}

/** Los acuerdos comerciales, dentro de Mundo. */
export function acuerdos(P) {
  return `<h3>Acuerdos comerciales</h3><p class="nota">Lo que cobra cada país por dejar entrar tus productos. ${P.mes() >= 1970 * 12 + 9 ? 'España y la Comunidad Europea firmaron un acuerdo en junio de 1970 y los aranceles bajaron.' : ''}</p>
  <div class="tabla"><table><thead><tr><th>Mercado</th><th>Campo</th><th>Fábrica</th><th>Vendes</th><th></th></tr></thead><tbody>${Object.entries(MERCADOS).filter(([, M]) => M.arancel.campo).map(([m, M]) => { const n = P.comercio.tratados[m] ?? 0, g = pegaTratado(P, m), v = P.ventas.filter((x) => x.m === m).reduce((s, x) => s + x.dinero, 0); return `<tr><td>${M.nombre}</td><td>${num(arancelDe(P, m, 'naranja') * 100)} %</td><td>${num(arancelDe(P, m, 'mueble') * 100)} %</td><td>${pts(v)}</td><td><button id="tr-${m}" data-a="tratado" data-v="${m}" ${g ? 'disabled' : ''}>${g || `${n ? 'Quitar el arancel' : 'Rebajar a la mitad'}: ${pts(TRATADO[n].dinero)} y ${TRATADO[n].puntos} de política`}</button></td></tr>`; }).join('')}</tbody></table></div>`;
}
export { CLASE };
