// Los paneles de Economía, Política, Tráfico, Historia y Partida. Cada función devuelve HTML a partir de la partida.
import { barra, conPrecio, esc, grafica, icono, num, pts } from './formato.js';
import { BIENES } from '../simulacion/economia.js';
import { AUTONOMIA, enMadrid, ESCANOS, ETAPAS, EXTERIOR, FIESTAS, GRUPOS, LEYES, MADRID, MAS_ADELANTE, MINISTERIOS, MISION, ORDENANZAS, PARTIDOS, PROYECTOS } from '../simulacion/politica.js';
import { MESES } from '../simulacion/partida.js';
import { carga, largoLinea } from '../simulacion/trafico.js';
import { COLOR_LINEA } from '../vista/calles.js';

export const TIPO_SUCESO = { real: 'Pasó de verdad', basado: 'Basado en la historia', inventado: 'Inventado', proyecto: 'Proyecto' };
const cabeza = (t, extra = '') => `<header><h2>${t}</h2>${extra}<small>Tiempo parado</small><button data-a="cerrar" class="cerrar" aria-label="Cerrar">${icono('quitar')}</button></header>`;

const pestanas = (lista, activa, accion) => `<div class="pestanas" role="tablist">${Object.entries(lista).map(([k, n]) => `<button id="pe-${k}" role="tab" data-a="${accion}" data-v="${k}" aria-selected="${k === activa}">${n}</button>`).join('')}</div>`;
const lineas = (l, clase, valor = pts) => { const m = Math.max(1, ...l.map(([, v]) => v)); return `<ul class="cuentas">${l.map(([k, v]) => `<li><span>${k}</span>${barra((v / m) * 100, clase)}<b>${valor(v)}</b></li>`).join('')}</ul>`; };
const evolucion = (P, i, titulo) => grafica(P.historia.map((h) => h[i]).filter((v) => v !== undefined), titulo);
const suma = (o) => Object.values(o).reduce((a, b) => a + b, 0);
const ECONOMIA = { cuentas: 'Cuentas', impuestos: 'Impuestos', trabajo: 'Trabajo', comercio: 'Comercio' };

export function economia(P, pestana) {
  return `${cabeza('Economía')}${pestanas(ECONOMIA, pestana, 'pestanaEco')}<div class="cuerpo">${{ cuentas, impuestos, trabajo, comercio }[pestana](P)}</div>`;
}

function cuentas(P) {
  const orden = (o) => Object.entries(o).filter(([, v]) => v >= 0.5).sort((a, b) => b[1] - a[1]);
  return `<p class="titular">${P.saldo >= 0 ? 'Cada mes sobran' : 'Cada mes faltan'} <b class="${P.saldo >= 0 ? 'bien' : 'mal'}">${pts(Math.abs(P.saldo))}</b></p>
  <h3>Entra <em>${pts(suma(P.entradas))}</em></h3>${lineas(orden(P.entradas), 'bien')}
  <h3>Sale <em>${pts(suma(P.gastos))}</em></h3>${lineas(orden(P.gastos), 'mal')}
  ${evolucion(P, 2, 'Dinero en caja, en miles de pesetas')}${evolucion(P, 1, 'Vecinos')}
  <h3>Préstamos</h3><p class="nota">Se devuelven en 60 meses con un 28 % de más. Puedes tener tres.</p>
  ${P.prestamos.map((p) => `<p>${pts(p.cantidad)}: quedan ${p.meses} meses a ${pts(p.cuota)}.</p>`).join('')}
  <div class="fila">${[1000, 2500, 5000].map((v) => `<button data-a="prestamo" data-v="${v}" ${P.prestamos.length >= 3 ? 'disabled' : ''}>Pedir ${pts(v)}</button>`).join('')}</div>`;
}

function impuestos(P) {
  const dem = P.regimen() === 'democracia', I = { vivienda: ['Viviendas', 'Viviendas'], comercio: ['Comercios', 'Comercios'], taller: ['Industria', 'Talleres'], huerta: ['Huerta', 'Huerta'] };
  return `<p class="nota">Si los subes entra más dinero, pero crece menos la ciudad y baja el apoyo.${dem ? ' El Parlamento no deja pasar del 12 %.' : ' De momento, el tope lo pones tú.'}</p>
  ${Object.entries(I).map(([k, [n, e]]) => `<label class="impuesto"><span>${n}</span><input type="range" id="imp-${k}" data-imp="${k}" min="2" max="${dem ? 12 : 18}" step="1" value="${P.impuestos[k]}"><output>${P.impuestos[k]} %</output></label><p class="nota">El último mes: ${pts(P.entradas[e] ?? 0)}.</p>`).join('')}`;
}

function trabajo(P) {
  const c = P.cuenta, libres = Math.max(0, c.puestos - c.activos), otros = c.puestos - c.comercio - c.taller - c.huerta - c.servicio;
  const consejo = P.paro > 9 ? 'Falta trabajo. Pinta industria, comercios o huerta.' : libres > c.activos * 0.1 ? 'Sobran puestos: faltan vecinos. Pinta casas.' : 'Hay trabajo para casi todos.';
  return `<p class="titular">Paro: <b class="${P.paro > 9 ? 'mal' : 'bien'}">${num(P.paro, 1)} %</b></p><p>${consejo}</p>
  <dl><dt>Pueden trabajar</dt><dd>${num(c.activos)}</dd><dt>Sin trabajo</dt><dd>${num((c.activos * P.paro) / 100)}</dd><dt>Puestos en total</dt><dd>${num(c.puestos)}</dd><dt>Puestos que nadie cubre</dt><dd>${num(libres)}</dd></dl>
  <h3>Dónde hay puestos</h3>${lineas([['Huerta', c.huerta], ['Industria', c.taller], ['Comercios', c.comercio], ['Servicios', c.servicio], ['Obras y puerto', otros]].sort((a, b) => b[1] - a[1]), '', num)}
  ${evolucion(P, 5, 'Paro, en %')}<p class="nota">Siempre queda algo de paro: gente que cambia de trabajo.</p>`;
}

function comercio(P) {
  const B = Object.entries(BIENES).map(([k, b]) => ({ k, b, c: P.comercioExterior[k] })).filter((x) => x.c), t = (v) => (v < 0.5 ? '–' : num(v / 10, v < 100 ? 1 : 0)), dif = P.exporta - P.importa, d = P.demanda.comercio;
  const parte = (campo) => B.map(({ b, c }) => [b.nombre, c[campo]]).filter(([, v]) => v >= 0.5).sort((x, y) => y[1] - x[1]);
  return `<p class="titular">${dif >= 0 ? 'Vendes fuera más de lo que compras' : 'Compras fuera más de lo que vendes'}: <b class="${dif >= 0 ? 'bien' : 'mal'}">${pts(Math.abs(dif))}</b></p>
  <h3>Se exporta <em>${pts(P.exporta)}</em></h3>${lineas(parte('cobrado'), 'bien')}
  <h3>Llega de fuera <em>${pts(P.importa)}</em></h3>${lineas(parte('pagado'), 'mal')}
  <p class="nota">Es dinero de empresas y llauradors, no tuyo. A ti te llega por los impuestos y el puerto.</p>
  <h3>Producto a producto <em>toneladas al mes</em></h3>
  <div class="tabla"><table><thead><tr><th>Producto</th><th>Hecho aquí</th><th>Gastado</th><th>Llega</th><th>Sale</th><th>Pts/kg</th></tr></thead><tbody>${B.map(({ k, b, c }) => { const q = P.precios[k] / b.base; return `<tr><td>${b.nombre}</td><td>${t(c.hace)}</td><td>${t(c.pide)}</td><td>${t(c.llega)}</td><td>${t(c.sale)}</td><td class="${q > 1.08 ? 'sube' : q < 0.85 ? 'baja' : ''}">${num(P.precios[k] * 10)}</td></tr>`; }).join('')}</tbody></table></div>
  ${evolucion(P, 6, 'Ventas fuera, en miles de pesetas')}${evolucion(P, 7, 'Compras fuera, en miles de pesetas')}
  <h3>Tiendas de la Zona</h3><p>${num(P.cuenta.comercio)} puestos en comercios. ${d > 25 ? 'Faltan tiendas: la gente compra lejos.' : d < -25 ? 'Hay demasiadas tiendas y venden poco.' : 'Hay las tiendas que hacen falta.'}</p>`;
}

/** Un árbol de casillas unidas con líneas. Sirve para los proyectos y para las fiestas. */
function arbol(lista, { hechos, pega, sel, accion, pie, avance, ramas = [], alto }) {
  const A = 158, B = 104, X = (p) => p.col * A + 4, Y = (p) => p.fila * B + (ramas.length ? 30 : 6), W = (Math.max(...Object.values(lista).map((p) => p.col)) + 1) * A, H = alto * B + 4 + (ramas.length ? 22 : 0), lineas = [];
  for (const [id, p] of Object.entries(lista)) {
    for (const q of [...(p.pide ?? []), ...(p.pideUno ?? [])]) { const o = lista[q], x1 = X(o) + 73, y1 = Y(o) + 72, x2 = X(p) + 73, y2 = Y(p); lineas.push(`<path class="${hechos.includes(q) ? 'hecho' : ''}" d="M${x1} ${y1}V${y2 - 12}H${x2}V${y2}"/>`); }
    for (const q of p.contra ?? []) if (q > id) { const o = lista[q], [i, d] = o.col < p.col ? [o, p] : [p, o]; if (d.col - i.col === 1) lineas.push(`<path class="contra" d="M${X(i) + 146} ${Y(i) + 36}H${X(d)}"/>`); }
  }
  return `<div class="scroll"><div class="arbol" style="width:${W}px;height:${H}px"><svg width="${W}" height="${H}">${lineas.join('')}</svg>
  ${ramas.map(([n, c, l, f = 0]) => `<span class="rama" style="left:${c * A + 4}px;top:${f * B}px;width:${l * A - 12}px">${n}</span>`).join('')}
  ${Object.entries(lista).map(([id, p]) => { const g = pega(id), e = hechos.includes(id) ? 'hecho' : g === 'En marcha' ? 'marcha' : g === 'Elegiste el otro camino' ? 'perdido' : g ? 'cerrado' : 'listo'; return `<button id="no-${id}" data-a="${accion}" data-v="${id}" class="nodo ${e}" aria-pressed="${sel === id}" style="left:${X(p)}px;top:${Y(p)}px"><span>${p.nombre}</span>${e === 'marcha' ? avance(p) : `<small>${e === 'hecho' ? 'Hecho' : e === 'perdido' ? 'Descartado' : pie(p, g)}</small>`}</button>`; }).join('')}</div></div>`;
}

const escanos = (e) => `<div class="escanos" role="img" aria-label="Reparto de los ${ESCANOS} escaños">${Object.entries(PARTIDOS).map(([k, p]) => `<i style="flex:${e[k]};background:${p.color}"></i>`).join('')}</div><ul class="partidos">${Object.entries(PARTIDOS).map(([k, p]) => `<li><i style="background:${p.color}"></i>${p.nombre} <small>(${p.texto})</small> <b>${e[k]}</b></li>`).join('')}</ul>`;
const PESTANAS = { gobierno: 'Gobierno', normas: 'Normas', proyectos: 'Proyectos', fiestas: 'Fiestas' };

export function politica(P, { pestana, sel, selFiesta }) {
  return `${cabeza('Política')}${pestanas(Object.fromEntries(Object.entries(PESTANAS).filter(([k]) => P.abierto(k))), pestana, 'pestana')}<div class="cuerpo ancho">${{ gobierno, normas, proyectos: (p) => proyectos(p, sel), fiestas: (p) => fiestas(p, selFiesta) }[pestana](P)}</div>`;
}

function gobierno(P) {
  const et = P.regimen(), m = enMadrid(P.mes());
  return `<p class="titular">${ETAPAS[et].nombre}</p><p class="nota">${ETAPAS[et].texto}</p>
  <div class="grupos">${Object.entries(GRUPOS).map(([k, g]) => `<div><b>${g.nombre}</b><span>${num(P.grupos[k])}</span>${barra(P.grupos[k], P.grupos[k] < 35 ? 'mal' : P.grupos[k] > 60 ? 'bien' : '')}<small>Quieren ${g.quiere}.</small></div>`).join('')}
  <div><b>Corrupción</b><span>${num(P.corrupcion)}</span>${barra(P.corrupcion, 'mal')}<small>${['Con censura tarda en saberse.', 'Si pasa de 48, saldrá en los periódicos.', 'Con prensa libre se sabe enseguida.'][P.leyes.prensa]}</small></div></div>
  ${et === 'tecnocracia' ? '' : `<h3>${et === 'democracia' ? 'Parlamento de la Zona' : 'Si se votara hoy'} <em>${ESCANOS} escaños</em></h3>${escanos((et === 'democracia' ? P.parlamento : P.encuesta()).escanos)}<p class="nota">${et === 'democracia' ? 'Hacen falta 50 votos. Lo que no apoya nadie más se pacta con influencia, y sale más caro. Próximas elecciones: junio de ' + (1977 + 4 * Math.ceil((P.mes() - 1977 * 12 - 4) / 48)) + '.' : 'Las elecciones son en junio de 1977. Si otro partido saca más que tú, se acaba la partida.'}</p>`}
  <h3>Tus ministros <em>${pts(P.sueldos())} al mes</em></h3><p class="nota">Dan ventajas y opinan en cada decisión. La última palabra es tuya. Cambiar a uno cuesta 5 de influencia.</p>
  <div class="ministerios">${Object.entries(MINISTERIOS).map(([k, M]) => `<section><h4>${M.nombre}</h4>${P.gabinete[k] ? `<p class="dice">«${P.informe(k)}»</p>` : '<p class="nota">Puesto libre.</p>'}${Object.entries(M.gente).map(([id, g]) => `<button id="mi-${id}" data-a="nombrar" data-k="${k}" data-v="${id}" aria-pressed="${P.gabinete[k] === id}"><b>${g.nombre}, ${g.quien}</b><span>${g.texto}</span><small>Sabe ${'●'.repeat(g.saber)}${'○'.repeat(5 - g.saber)} · ${g.sueldo ? `${pts(g.sueldo)} al mes` : 'no cobra'}</small></button>`).join('')}</section>`).join('')}</div>
  <h3>Quién manda en Madrid <em>relación: ${num(P.madrid)}</em></h3>${barra(P.madrid, P.madrid < 25 ? 'mal' : '')}<p><b>${m.nombre}</b>, ${m.cargo}. ${m.hecho}</p><p class="nota">Efecto en el juego (inventado): ${m.ventaja}</p>`;
}

function normas(P) {
  const dem = P.regimen() === 'democracia';
  return `<h3>Qué se puede hacer y decir</h3><p class="nota">${dem ? 'Ahora las leyes pasan por el Parlamento.' : 'Mandas tú. A más libertad, más contentos los vecinos y menos Madrid.'} Tienes ${num(P.influencia)} de influencia.</p>
  <div class="leyes">${Object.entries(LEYES).map(([k, L]) => `<section><h4>${L.nombre}</h4><div class="niveles">${L.niveles.map((n, i) => { const c = P.costeLey(k, i), on = P.leyes[k] === i; return `<button id="le-${k}${i}" data-a="ley" data-k="${k}" data-v="${i}" aria-pressed="${on}" ${!on && P.influencia < c ? 'disabled' : ''}><b>${n}</b><span>${L.textos[i]}</span><small>${on ? 'En vigor' : `${c} de influencia`}</small></button>`; }).join('')}</div></section>`).join('')}</div>
  <h3>Ordenanzas <em>${P.ordenanzas.length} de 3</em></h3><div class="ordenanzas">${Object.entries(ORDENANZAS).map(([k, o]) => { const on = P.ordenanzas.includes(k), c = o.inf + P.pactar(o.g), no = !on && (P.influencia < c || P.ordenanzas.length >= 3); return `<button id="or-${k}" data-a="ordenanza" data-v="${k}" aria-pressed="${on}" ${no ? 'disabled' : ''}><b>${o.nombre}</b><span>${o.texto}</span><small>${on ? 'En vigor. Toca para retirarla' : `${c} de influencia`}</small></button>`; }).join('')}</div>
  <p class="nota">Qué se construye en cada parcela (altura y vivienda barata, normal o cara) se elige con la herramienta Zonas. Los impuestos están en Economía.</p>`;
}

const detalle = (s, coste, boton, accion, v, no) => `<article class="proyecto"><h4>${s.nombre}</h4><p>${s.efecto}</p><p class="real"><b>En la historia real.</b> ${s.real}</p><p class="nota">${coste}</p><button data-a="${accion}" data-v="${v}" class="fuerte" ${no ? 'disabled' : ''}>${no || boton}</button></article>`;

function proyectos(P, sel) {
  const s = PROYECTOS[sel];
  return `<p class="nota">Uno cada vez. Los que se unen con una línea naranja se excluyen: eliges un futuro y pierdes el otro.</p>
  ${arbol(PROYECTOS, { hechos: P.hechos, pega: (id) => P.pega(id), sel, accion: 'ver', alto: 4, pie: (p) => (p.desde && P.anyo() < p.desde ? `Desde ${p.desde}` : `${p.meses} meses`), avance: (p) => barra((P.enCurso.lleva / p.meses) * 100, 'bien'), ramas: [['El río', 0, 2], ['Trabajo', 2, 3], ['La ciudad', 5, 2], ['Democracia', 3, 1, 3]] })}
  ${s ? detalle(s, `Cuesta ${pts(s.dinero)} y ${P.influenciaDe(sel)} de influencia. Tarda ${s.meses} meses.`, 'Empezar este proyecto', 'empezar', sel, P.pega(sel)) : ''}`;
}

function fiestas(P, sel) {
  const s = FIESTAS[sel];
  return `<p class="nota">Se desbloquean al momento y no ocupan tu proyecto. Hace falta gente, algo de dinero y ganas.</p>
  ${arbol(FIESTAS, { hechos: P.fiestas, pega: (id) => P.pegaFiesta(id), sel, accion: 'verFiesta', alto: 3, pie: (p) => `${num(p.pob)} vecinos` })}
  ${detalle(s, `Cuesta ${pts(s.dinero)} y ${s.inf} de influencia.`, 'Desbloquear', 'fiesta', sel, P.pegaFiesta(sel))}`;
}

export function mundo(P) {
  const r = P.riqueza(), aut = AUTONOMIA[P.autonomia];
  return `${cabeza('Mundo')}<div class="cuerpo">
  <h3>La Zona ante Madrid</h3><p>${aut ? `<b>${aut.nombre}.</b> ${aut.texto}` : 'Existes por orden de Franco. Cuando cambie el Gobierno habrá que negociar qué eres.'}</p>
  <div class="grupos uno"><div><b>Riqueza propia</b><span>${num(r)}</span>${barra(r, r >= 55 ? 'bien' : '')}<small>${r >= 55 ? 'Eres rico: podrás exigir. A otros también les dará ideas.' : r >= 25 ? 'Vas tirando. Con buena relación aún se puede pedir mucho.' : 'Vives del dinero de Madrid. Así se negocia mal.'}</small></div>
  <div><b>Relación con Madrid</b><span>${num(P.madrid)}</span>${barra(P.madrid, P.madrid < 25 ? 'mal' : '')}<small>${P.regimen() === 'tecnocracia' ? 'Si baja de 20 mucho tiempo, te quitan la Zona.' : 'Cuenta al negociar la autonomía.'}</small></div>
  <div><b>Tensión por las autonomías</b><span>${num(P.tension)}</span>${barra(P.tension, P.tension > 45 ? 'mal' : '')}<small>Sube si la Zona consigue lo que otros piden. Cambia la historia de España.</small></div></div>
  <h3>Relaciones</h3><p class="nota">Mandar una delegación cuesta ${pts(MISION.dinero)} y ${MISION.inf} de influencia${P.regimen() === 'tecnocracia' ? '. Con Franco, a Madrid no le gusta que viajes por tu cuenta' : ''}.</p>
  ${Object.entries(EXTERIOR).map(([k, x]) => { const g = P.pegaViaje(k), v = P.exterior[k]; return `<div class="relacion"><div class="grupos uno"><div><b>${x.nombre}</b><span>${num(v)}</span>${barra(v, v < 35 ? 'mal' : v > 60 ? 'bien' : '')}<small>Quiere ${x.quiere}. ${x.efecto}</small></div></div><button id="vi-${k}" data-a="viajar" data-v="${k}" ${g ? 'disabled' : ''}>${g || 'Enviar delegación'}</button></div>`; }).join('')}
  <h3>Lo que viene más adelante</h3><p class="nota">Todavía no se juega: llegará en próximas versiones.</p><ol class="diario">${MAS_ADELANTE.map(([a, t]) => `<li><time>${a}</time>${t}</li>`).join('')}</ol></div>`;
}

export function trafico(P, ver) {
  const T = P.trafico, peor = P.peorTramo(), fl = ['Al trabajo', 'De compras', 'Camiones'], tot = [0, 0, 0];
  for (const t of P.red.tramos.values()) t.flujo.forEach((v, i) => { tot[i] += v * t.largo; });
  const s = tot.reduce((a, b) => a + b, 0) || 1;
  return `${cabeza('Tráfico')}<div class="cuerpo">
  <p class="titular">${T.atasco < 0.04 ? 'La ciudad se mueve bien' : T.atasco < 0.14 ? 'Hay calles cargadas' : 'La ciudad está atascada'}</p>
  <button data-a="calor" aria-pressed="${ver}" class="fuerte">${ver ? 'Ocultar el mapa de tráfico' : 'Ver el mapa de tráfico'}</button>
  <p class="escala"><i></i><span>Libre</span><span>Llena</span><span>Atascada</span></p>
  <dl><dt>Viajes en coche</dt><dd>${num(T.coches)}</dd><dt>A pie</dt><dd>${num(T.andando)}</dd><dt>En autobús</dt><dd>${num(T.bus)}</dd><dt>Tiempo medio</dt><dd>${num(T.media / 60, 1)} min</dd></dl>
  <h3>Quién llena las calles</h3><ul class="cuentas">${fl.map((n, i) => `<li><span>${n}</span>${barra((tot[i] / s) * 100)}<b>${num((tot[i] / s) * 100)} %</b></li>`).join('')}</ul>
  ${peor ? `<h3>La calle más cargada</h3><p><b>${esc(peor.nombre || 'Calle nueva')}</b>: va al ${num(carga(peor) * 100)} % de lo que puede llevar.</p><button data-a="peor">Ir a verla</button>` : ''}
  <h3>Autobuses</h3><p class="nota">Con la herramienta Autobús, toca los cruces por donde pasa la línea. Funciona a menos de 340 m de cada parada.</p>
  ${P.lineas.map((l, i) => `<div class="linea"><i style="background:${COLOR_LINEA[i % 4]}"></i><span><b>Línea ${i + 1}</b> ${l.paradas.length} paradas, ${num(largoLinea(P, l) / 1000, 1)} km</span><button data-a="bus" data-l="${i}" data-v="-1" aria-label="Quitar un autobús a la línea ${i + 1}">−</button><b>${l.buses}</b><button data-a="bus" data-l="${i}" data-v="1" aria-label="Poner un autobús más en la línea ${i + 1}">+</button><button data-a="borrarLinea" data-l="${i}">Borrar</button></div>`).join('') || '<p>Todavía no hay ninguna línea.</p>'}
  <h3>Qué puedes hacer</h3><p>Abre otra calle para repartir los coches, convierte una calle en avenida, pon autobuses o acerca el trabajo a las casas. En Política puedes pasar el reparto a la noche.</p></div>`;
}

export function historia(P) {
  const f = (m) => `${MESES[m % 12]} de ${Math.floor(m / 12)}`;
  return `${cabeza('Historia')}<div class="cuerpo">
  <p class="titular">${f(P.mes())}</p>
  <h3>Lo que ha pasado en tu ciudad</h3><ol class="diario">${P.diario.map((d) => `<li><time>${f(d.mes)}</time><b>${esc(d.titulo)}</b><small class="${d.tipo}">${TIPO_SUCESO[d.tipo]}</small></li>`).join('') || '<li>De momento, nada. Pon el tiempo en marcha.</li>'}</ol>
  <h3>Quién mandaba de verdad en Madrid</h3>${MADRID.map((a) => `<p><b>${a.nombre}</b>, ${a.cargo}. ${a.hecho}</p>`).join('')}
  <h3>Qué es real y qué no</h3><p>Esto es una realidad alternativa: aquí Valencia no existe y Franco crea una zona económica que nunca hubo.</p>
  <p>Son reales el río, la costa, el trazado de Patraix, los cargos de Madrid y lo que pone «${TIPO_SUCESO.real}», aunque sus efectos en la Zona son inventados. La Albufera está más cerca que en la realidad.</p>
  <p>Son inventados tú, tu familia, tus ministros, los partidos de la Zona, los precios y las empresas de los sucesos.</p></div>`;
}

export function partida(P, hay, aviso) {
  return `${cabeza('Partida')}<div class="cuerpo">
  <p>La partida se guarda sola en este navegador cada tres meses de juego.</p>
  <div class="fila"><button data-a="guardar" class="fuerte">Guardar ahora</button><button data-a="cargar" ${hay ? '' : 'disabled'}>Volver a lo guardado</button></div>
  <p class="nota" id="aviso-partida" role="status">${aviso ?? ''}</p>
  <h3>Llevarla a otro ordenador</h3><p class="nota">Copia el código y pégalo en el otro sitio.</p>
  <button data-a="copiar">Copiar código de la partida</button>
  <textarea id="codigo" rows="4" placeholder="Pega aquí un código de partida" aria-label="Código de partida"></textarea>
  <button data-a="pegar">Cargar este código</button>
  <h3>Empezar de cero</h3><button data-a="nueva">Nueva partida</button>
  <h3>Cómo se juega</h3><p>Ratón: arrastra para moverte, botón derecho para girar y rueda para acercarte. Teclado: WASD o flechas para moverte, Q y E para girar, espacio para parar el tiempo, 1 a 3 para la velocidad y Escape para soltar la herramienta.</p><p>En el móvil: un dedo mueve o dibuja, dos dedos acercan y giran.</p>
  <h3>Créditos</h3><p>Mapa: © OpenStreetMap contributors, a través de Overture Maps. Árboles y naves: Kenney (dominio público). El resto está hecho para este juego.</p></div>`;
}

export function suceso(s, consejo) {
  return `<article class="suceso" role="dialog" aria-modal="true" aria-labelledby="t-suceso"><small class="${s.tipo}">${TIPO_SUCESO[s.tipo]}</small><h2 id="t-suceso">${s.titulo}</h2><p>${s.texto}</p>${consejo ? `<p class="consejo"><b>${consejo.nombre}, ${consejo.quien}, te aconseja:</b> «${s.op[consejo.op].t.replace(/ \(.*?\)|[«»]/g, '')}».</p>` : ''}<div>${s.op.map((o, i) => `<button data-a="responder" data-v="${i}" ${o.no ? 'disabled' : ''}>${conPrecio(o.t)}<span>${o.no || consecuencias(o.e)}</span></button>`).join('')}</div></article>`;
}

function consecuencias(e) {
  const N = { influencia: 'influencia', madrid: 'Madrid', corrupcion: 'corrupción', tension: 'tensión', ...Object.fromEntries([...Object.entries(GRUPOS).map(([k, g]) => [k, g.nombre.toLowerCase()]), ...Object.entries(EXTERIOR).map(([k, g]) => [k, g.nombre])]) }, l = [];
  for (const [k, v] of Object.entries(e)) if (N[k] && v) l.push(`${N[k]} ${v > 0 ? '+' : '−'}${Math.abs(v)}`);
  if (e.autonomia) l.unshift(AUTONOMIA[e.autonomia].texto.replace(/\.$/, ''));
  for (const v of [e.ley, e.ley2]) if (v) l.push(`${LEYES[v[0]].nombre.toLowerCase()}: ${LEYES[v[0]].niveles[v[1]].toLowerCase()}`);
  if (e.mod) l.push(`${e.mod[0].toLowerCase()} durante ${e.mod[1]} ${e.mod[1] === 1 ? 'mes' : 'meses'}`);
  return l.join(' · ');
}

const INTRO = [
  ['El Pardo, enero de 1964', 'Franco quiere levantar el este de España. En el mapa, donde debería haber una gran ciudad, solo hay huerta, un río con mal genio y un pueblo con cuatro fábricas: Patraix.'],
  ['La comida del domingo', 'Tú eres el cuñado de un amigo suyo. Llevas años diciendo en cada comida familiar: «Esto lo arreglo yo en cuatro días si estuviera en el Gobierno».'],
  ['El encargo', 'Franco, por no oírte más, firma un papel. Nace la Zona Económica de Valencia y queda en tus manos. Impuestos, obras, periódicos: decides tú. Nadie ha preguntado si sabes.'],
];
export function intro(i, nombre) {
  const [t, x] = INTRO[i], fin = i === INTRO.length - 1;
  return `<article class="suceso" role="dialog" aria-modal="true"><small class="inventado">Realidad alternativa</small><h2>${t}</h2><p>${x}</p>${fin ? `<label class="nombre">¿Cómo te llamas?<input id="nombre" maxlength="30" value="${esc(nombre)}" autocomplete="off"></label>` : ''}<div><button data-a="intro" class="fuerte">${fin ? 'Tomar posesión' : 'Seguir'}</button>${fin ? '' : '<button data-a="intro" data-v="saltar">Saltar la historia</button>'}</div></article>`;
}
