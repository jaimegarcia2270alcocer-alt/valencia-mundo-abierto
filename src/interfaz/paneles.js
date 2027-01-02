// Los paneles de Economía, Política, Tráfico, Historia y Partida. Cada función devuelve HTML a partir de la partida.
import { SITIOS } from '../simulacion/sitios.js';
import { COPIA } from '../guardado/cartas.js';
import { hace } from '../guardado/guardado.js';
import { nomina, plazas, quieren, RAMAS, ritmo, SUELDOS, TECNICAS, titulados, meses as mesesTecnica } from '../simulacion/ciencia.js';
import { miniatura as foto2 } from './miniaturas.js';
import { ayudas } from './periodico.js';
import { vecinos as fichasVecinos } from './vecinos.js';
import { evolucion } from './graficas.js';
import { barra, conPrecio, esc, icono, motivos, num, pts } from './formato.js';
import { activa, basesDe, CLASES, cubierto, llegadas, peorSitio } from '../simulacion/urgencias.js';
import { motivosVecinos } from '../simulacion/motivos.js';
import { DIBUJO_PUNTOS, foto, pintado, portada, recorte, retrato, vacante } from './arte.js';
import { BIENES, SERVICIOS } from '../simulacion/economia.js';
import { AUTONOMIA, enMadrid, ESCANOS, ETAPAS, EXTERIOR, FIESTAS, GRUPOS, LEYES, MADRID, MINISTERIOS, MISION, ORDENANZAS, PARTIDOS, PROYECTOS } from '../simulacion/politica.js';
import { PLAN, PLANES, VERBENA } from '../simulacion/politica.js';
import { DECADAS, LOGROS, pideLogro, PUNTOS } from '../simulacion/avance.js';
import { APOYO, nota as notaRamo, RAMOS, razones } from '../simulacion/industria.js';
import { NIVELES } from '../simulacion/trabajo.js';
import { carga, cargaPie, largoLinea, lleno } from '../simulacion/trafico.js';
import { puerto } from './puerto.js';
import { acuerdos, comarcas, comercio, empresas, rutas, vida } from './comercio.js';
import { deFuera, vuelos } from './vuelos.js';
import { lago } from './lago.js';
import { grandes } from './grandes.js';
import { plan } from './plan.js';
import { efectos, bandos, rumbo } from './rumbo.js';
import { escanosPleno, estudiar, grupos, pleno } from './grupos.js';
import { votos } from '../simulacion/cortes.js';
import { distritos, futuro, orden } from './ciudad.js';
import { ESTADOS, independiente } from '../simulacion/futuro.js';
import { TRANSPORTE } from '../simulacion/trafico.js';
import { COMPLEJIDAD } from '../simulacion/avance.js';
import { COLOR_LINEA } from '../vista/calles.js';
import { pidenRotonda, TAMANOS } from '../simulacion/rotondas.js';

export const TIPO_SUCESO = { real: 'Pasó de verdad', basado: 'Basado en la historia', inventado: 'Inventado', proyecto: 'Proyecto' };
/** El color de cada sección, para su botón y su panel. */
export const COLOR = { vecinos: '#a8572c', avance: '#b5650f', economia: '#3b7a36', politica: '#28589a', mundo: '#1f7f9c', ciencia: '#0f7a78', trafico: '#96761a', historia: '#8a3f22', partida: '#59606a' };
const cabeza = (t, extra = '', k = { Avance: 'avance', Economía: 'economia', Política: 'politica', Mundo: 'mundo', Tráfico: 'trafico', Ciencia: 'birrete', Historia: 'historia', Vecinos: 'gente' }[t] ?? 'partida') => `<header>${pintado(k)}<h2>${t}</h2>${extra}<small>Tiempo parado</small><button data-a="cerrar" class="cerrar" aria-label="Cerrar">${icono('quitar')}</button></header>`;

const pestanas = (lista, activa, accion) => `<div class="pestanas" role="tablist">${Object.entries(lista).map(([k, n]) => `<button id="pe-${k}" role="tab" data-a="${accion}" data-v="${k}" aria-selected="${k === activa}">${n}</button>`).join('')}</div>`;
const lineas = (l, clase, valor = pts) => { const m = Math.max(1, ...l.map(([, v]) => v)); return `<ul class="cuentas">${l.map(([k, v]) => `<li><span>${k}</span>${barra((v / m) * 100, clase)}<b>${valor(v)}</b></li>`).join('')}</ul>`; };
const suma = (o) => Object.values(o).reduce((a, b) => a + b, 0);
const ECONOMIA = { cuentas: 'Cuentas', impuestos: 'Impuestos', pib: 'PIB', trabajo: 'Trabajo', vida: 'Vida', industria: 'Industria', empresas: 'Empresas', comercio: 'Comercio', rutas: 'Rutas', puerto: 'Puerto', comarcas: 'Comarcas', vuelos: 'Vuelos', lago: 'Albufera', grandes: 'Grandes obras', plan: 'El Plan', expats: 'De fuera' };
const CERRADAS = ['vida', 'empresas', 'rutas', 'puerto', 'comarcas', 'vuelos', 'lago', 'grandes', 'plan', 'expats'], LLAVE = { vuelos: 'aerolineas', lago: 'albufera' };

export function economia(P, pestana, ver) {
  const at = P.atadas(); return `${cabeza('Economía')}${pestanas(Object.fromEntries(Object.entries(ECONOMIA).filter(([k]) => !CERRADAS.includes(k) || P.abierto(LLAVE[k] ?? k))), pestana, 'pestanaEco')}<div class="cuerpo">${at && pestana === 'impuestos' ? `<p class="atada">${at}.</p>` : ''}${{ cuentas, impuestos, pib, trabajo, vida, industria, empresas, comercio, rutas, puerto, comarcas, vuelos, lago, grandes, plan, expats: deFuera }[pestana](P, ver)}</div>`;
}

function cuentas(P) {
  const orden = (o) => Object.entries(o).filter(([, v]) => v >= 0.5).sort((a, b) => b[1] - a[1]);
  return `<p class="titular">${P.saldo >= 0 ? 'Cada mes sobran' : 'Cada mes faltan'} <b class="${P.saldo >= 0 ? 'bien' : 'mal'}">${pts(Math.abs(P.saldo))}</b></p>
  <h3>Entra <em>${pts(suma(P.entradas))}</em></h3>${lineas(orden(P.entradas), 'bien')}
  <h3>Sale <em>${pts(suma(P.gastos))}</em></h3>${lineas(orden(P.gastos), 'mal')}
  ${evolucion(P, 2, 'Dinero en caja', 'pts')}${evolucion(P, 1, 'Vecinos')}
  <h3>Préstamos</h3><p class="nota">Se devuelven en 60 meses con un 28 % de más. Puedes tener tres.</p>
  ${P.prestamos.map((p) => `<p>${pts(p.cantidad)}: quedan ${p.meses} meses a ${pts(p.cuota)}.</p>`).join('')}
  <div class="fila">${[1000, 2500, 5000].map((v) => `<button data-a="prestamo" data-v="${v}" ${P.prestamos.length >= 3 ? 'disabled' : ''}>Pedir ${pts(v)}</button>`).join('')}</div>`;
}

/** Avance: las décadas, los puntos y los logros. */
export function avance(P) {
  const D = DECADAS[P.decada], g = P.ganancia(), pend = LOGROS.filter((l) => !P.logros.includes(l.id)), sig = pend.filter((l) => !l.suceso), va = (l) => (l.pob ? P.pob / l.pob : l.pib ? P.pib / l.pib : P.pibCap / l.cap) * 100;
  return `${cabeza('Avance')}<div class="cuerpo"><p class="titular">${D.nombre}: ${num(P.progreso() * 100)} %</p><p class="nota">${D.lema} El año no corre solo: avanza cuando gastas puntos. Con el 100 % empieza la década siguiente.</p>
  ${Object.entries(PUNTOS).map(([k, x]) => `<section class="tipo" style="--c:${x.color}"><h4>${pintado(DIBUJO_PUNTOS[k])}${x.nombre}<b>${num(Math.floor(P.puntos[k]))}</b></h4><span class="medidor"><i style="width:${Math.min(100, (P.gastado[k] / D.meta[k]) * 100)}%"></i></span><small>Gastados ${num(P.gastado[k])} de ${D.meta[k]} en esta década. Ganas ${num(g[k], 1)} al mes.</small><p>Se gana ${x.gana}. Se gasta en ${x.gasta}.</p>${k === 'sociedad' ? `<button data-a="verbena" ${P.pegaVerbena() ? 'disabled' : ''}>${P.pegaVerbena() || `Montar una verbena: ${VERBENA.puntos} puntos y ${pts(VERBENA.dinero)}`}</button>` : ''}</section>`).join('')}
  <h3>Próximos logros</h3><ul class="logros">${sig.slice(0, 5).map((l) => `<li><b>${l.nombre}</b><small>${pideLogro(l)}. ${l.texto}</small>${barra(va(l), 'bien')}</li>`).join('')}</ul>
  <h3>Conseguidos <em>${P.logros.length} de ${LOGROS.length}</em></h3><ul class="logros hechos">${LOGROS.filter((l) => P.logros.includes(l.id)).reverse().map((l) => `<li><b>${l.nombre}</b><small>${l.texto}</small></li>`).join('') || '<li>Todavía ninguno. El primero, con 40 vecinos.</li>'}</ul></div>`;
}

function pib(P) {
  const l = Object.entries(P.sectores).filter(([, v]) => v > 0.5).sort((a, b) => b[1] - a[1]);
  return `<p class="titular">PIB: <b>${pts(P.pib * 1000)}</b> al año</p><p>Todo lo que produce la Zona. Por persona son <b>${pts(P.pibCap / 1000)}</b>.</p><p class="nota">Como referencia, en la España de 1964 eran 42.000 pts por persona. Es un cálculo aproximado a partir de datos en dólares.</p>
  <h3>De dónde sale <em>cada mes</em></h3>${lineas(l, 'bien')}${evolucion(P, 8, 'PIB al año', 'mil')}${evolucion(P, 9, 'PIB por persona', 'pts')}<p class="nota">El PIB abre calles más anchas, terreno e industria, y da puntos de desarrollo.</p>`;
}

function industria(P) {
  const abierto = P.abierto('ramos'), o = RAMOS.map((R, k) => [R, k, notaRamo(P, k)]).sort((a, b) => b[2] - a[2]);
  return `<p class="nota">Tú pintas el suelo y las empresas vienen solas. Viene más a menudo el ramo que mejor lo tiene, según tu gente, tus normas, tus impuestos y tus amigos de fuera.</p>
  ${o.map(([R, k, n]) => { const z = razones(P, k).filter(([, v]) => Math.abs(v) >= 2).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])); return `<section class="ramo"><h4>${R.nombre}<b class="${n > 15 ? 'bien' : n < 0 ? 'mal' : ''}">${n > 30 ? 'Muchas ganas de venir' : n > 10 ? 'Interesados' : n > -5 ? 'Dudan' : 'No vienen'}</b></h4><p>${R.texto} ${num(P.cuenta.ramos[k] + (R.id === 'seda' ? 110 : 0))} puestos.</p><ul>${z.map(([t, v]) => `<li class="${v > 0 ? 'bien' : 'mal'}">${v > 0 ? '+' : '−'} ${t}</li>`).join('')}</ul>${abierto ? `<button data-a="apoyar" data-v="${R.id}" aria-pressed="${P.apoyo === R.id}">${P.apoyo === R.id ? 'Quitar la ayuda' : `Ayudar: ${APOYO.puntos} de desarrollo y ${pts(APOYO.mes)} al mes`}</button>` : ''}</section>`; }).join('')}
  ${abierto ? '' : '<p class="nota">Con un PIB de 60 millones podrás dar ayudas a un ramo.</p>'}`;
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
  <h3>Quién vive aquí</h3><div class="tabla"><table><thead><tr><th>Nivel</th><th>Vecinos</th><th>Paro</th><th>Puestos cubiertos</th><th>Sueldo al mes</th></tr></thead><tbody>${NIVELES.map((n, l) => `<tr><td>${n.nombre}</td><td>${num(c.gente[l])}</td><td>${num(P.paroNivel[l], 1)} %</td><td>${num(P.cubierto[l] * 100)} %</td><td>${pts(P.sueldo[l])}</td></tr>`).join('')}</tbody></table></div>
  <p>Alquiler: <b>${P.alquiler < 0.95 ? 'barato' : P.alquiler < 1.3 ? 'normal' : P.alquiler < 1.6 ? 'caro' : 'por las nubes'}</b>. ${P.alquiler > 1.3 ? 'Quedan pocos pisos y a algunos ya no les compensa venir.' : 'Hay pisos libres.'}${c.gente[0] + c.gente[1] && P.chabolas[0] + P.chabolas[1] >= 1 ? ` Hay ${num(P.chabolas[0] + P.chabolas[1])} personas en chabolas.` : ''}</p>
  <h3>Dónde hay puestos</h3>${lineas([['Huerta', c.huerta], ['Industria', c.taller], ['Comercios', c.comercio], ['Servicios', c.servicio], ['Obras y puerto', otros]].sort((a, b) => b[1] - a[1]), '', num)}
  ${evolucion(P, 5, 'Paro', 'pct')}<p class="nota">Siempre queda algo de paro: gente que cambia de trabajo.</p>`;
}

/** Un árbol de casillas unidas con líneas. Sirve para los proyectos y para las fiestas. */
function arbol(lista, { hechos, pega, sel, accion, pie, avance, ramas = [], alto, dibujo = recorte }) {
  const A = 178, B = 104, X = (p) => p.col * A + 4, Y = (p) => p.fila * B + (ramas.length ? 30 : 6), W = (Math.max(...Object.values(lista).map((p) => p.col)) + 1) * A, H = alto * B + 4 + (ramas.length ? 22 : 0), lineas = [];
  for (const [id, p] of Object.entries(lista)) {
    for (const q of [...(p.pide ?? []), ...(p.pideUno ?? [])]) { const o = lista[q], x1 = X(o) + 83, y1 = Y(o) + 72, x2 = X(p) + 83, y2 = Y(p); lineas.push(`<path class="${hechos.includes(q) ? 'hecho' : ''}" d="M${x1} ${y1}V${y2 - 12}H${x2}V${y2}"/>`); }
    for (const q of p.contra ?? []) if (q > id) { const o = lista[q], [i, d] = o.col < p.col ? [o, p] : [p, o]; if (d.col - i.col === 1) lineas.push(`<path class="contra" d="M${X(i) + 166} ${Y(i) + 36}H${X(d)}"/>`); }
  }
  return `<div class="scroll"><div class="arbol" style="width:${W}px;height:${H}px"><svg width="${W}" height="${H}">${lineas.join('')}</svg>
  ${ramas.map(([n, c, l, f = 0]) => `<span class="rama" style="left:${c * A + 4}px;top:${f * B}px;width:${l * A - 12}px">${n}</span>`).join('')}
  ${Object.entries(lista).map(([id, p]) => { const g = pega(id), e = hechos.includes(id) ? 'hecho' : g === 'En marcha' ? 'marcha' : g === 'Elegiste el otro camino' ? 'perdido' : g ? 'cerrado' : 'listo'; return `<button id="no-${id}" data-a="${accion}" data-v="${id}" class="nodo ${e}" aria-pressed="${sel === id}" style="left:${X(p)}px;top:${Y(p)}px">${dibujo(id)}<span>${p.nombre}</span>${e === 'marcha' ? avance(p) : `<small>${e === 'hecho' ? 'Hecho' : e === 'perdido' ? 'Descartado' : pie(p, g)}</small>`}</button>`; }).join('')}</div></div>`;
}

const escanos = (e) => `<div class="escanera">${escanosPleno(e, 'escaños tuyos')}<ul class="partidos">${Object.entries(PARTIDOS).map(([k, p]) => `<li><i style="background:${p.color}"></i>${p.nombre} <small>(${p.texto})</small> <b>${e[k]}</b></li>`).join('')}</ul></div>`;
const FOTO_MADRID = { 'Laureano López Rodó': 'lopez', 'Luis Carrero Blanco': 'carrero', 'Carlos Arias Navarro': 'arias', 'Adolfo Suárez': 'suarez' };
const PESTANAS = { gobierno: 'Gobierno', grupos: 'Grupos', rumbo: 'Rumbo', normas: 'Normas', ayudas: 'Ayudas', orden: 'Orden', distritos: 'Distritos', proyectos: 'Proyectos', fiestas: 'Fiestas', futuro: 'Futuro' };

export function politica(P, { pestana, sel, selFiesta, selDistrito, selLey }) {
  const at = P.atadas(); return `${cabeza('Política')}${pestanas(Object.fromEntries(Object.entries(PESTANAS).filter(([k]) => P.abierto(k === 'ayudas' ? 'normas' : k))), pestana, 'pestana')}<div class="cuerpo ancho">${at && ['gobierno', 'normas', 'ayudas'].includes(pestana) ? `<p class="atada">${at}. Puedes seguir construyendo.</p>` : ''}${{ gobierno, grupos, rumbo, normas: (p) => normas(p, selLey), ayudas, orden, futuro, distritos: (p) => distritos(p, selDistrito), proyectos: (p) => proyectos(p, sel), fiestas: (p) => fiestas(p, selFiesta) }[pestana](P)}</div>`;
}

function gobierno(P) {
  const et = P.regimen(), m = enMadrid(P.mes()), f = P.confianza();
  const titular = P.oposicion ? 'Otro partido calienta tu silla' : P.intervenida > P.luna() ? 'Hay un interventor en el despacho' : f < 35 ? 'Silbidos bajo el balcón del Ayuntamiento' : f < 60 ? 'Luz en el Ayuntamiento hasta las tantas' : 'Aplausos en la plaza, y nadie los había pagado';
  const e = et === 'tecnocracia' ? null : (et === 'democracia' ? P.parlamento : P.encuesta()).escanos, dura = P.mods.filter((x) => x.nombre && x.meses > 0 && Object.keys(x.m ?? {}).length).sort((a, b) => b.meses - a.meses).slice(0, 8);
  return `<div class="despacho"><div class="portadilla casa"><div class="cabecera"><b>La Voz de la Zona</b><span>Patraix, ${P.anyo()} · Diario de la mañana · 2 ptas.</span></div><h4>${titular}</h4><figure><img src="${foto('ayuntamiento')}" alt="Dibujo de la fachada del Ayuntamiento de València" width="660" height="440"><figcaption>Dibujo de esta redacción, inspirado en el Ayuntamiento de València.</figcaption></figure><p class="lead"><b>${ETAPAS[et].nombre}.</b> ${ETAPAS[et].texto}</p></div>
  <div class="parte"><div class="datos"><div class="dato ${f < 32 ? 'mal' : f > 60 ? 'bien' : ''}" data-d="apoyo"><small>Apoyo</small><b>${num(f)} %</b><span>la media de los grupos</span></div>${et === 'tecnocracia' ? `<div class="dato ${P.madrid < 28 ? 'mal' : ''}" data-d="madrid"><small>Madrid</small><b>${num(P.madrid)} %</b><span>paciencia que le queda</span></div>` : `<div class="dato ${e.tuyo < 50 ? 'mal' : 'bien'}" data-d="escanos"><small>${et === 'democracia' ? 'Parlamento' : 'Si se votara'}</small><b>${e.tuyo}</b><span>de ${ESCANOS} escaños</span></div>`}<div class="dato" data-d="p-politica"><small>Política</small><b>${num(Math.floor(P.puntos.politica))}</b><span>+${num(P.ganancia().politica, 1)} al mes</span></div></div>
  ${e ? escanos(e) : `<p class="nota">No hay Parlamento. Mandas tú, mientras Madrid quiera.</p>`}</div></div>
  <div class="grupos">${Object.entries(GRUPOS).map(([k, g]) => `<div data-d="grupo-${k}"><b>${g.nombre}</b><span>${num(P.grupos[k])}</span>${barra(P.grupos[k], P.grupos[k] < 35 ? 'mal' : P.grupos[k] > 60 ? 'bien' : '')}<small>Quieren ${g.quiere}.</small></div>`).join('')}
  <div data-d="corrupcion"><b>Corrupción</b><span>${num(P.corrupcion)}</span>${barra(P.corrupcion, 'mal')}<small>${['Con censura tarda en saberse.', 'Si pasa de 48, saldrá en los periódicos.', 'Con prensa libre se sabe enseguida.'][P.leyes.prensa]}</small></div></div>
  ${dura.length ? `<h3>Lo que se nota ahora</h3><div class="pesa">${dura.map((x) => `<div><b>${x.nombre}</b><em>${x.meses === 1 ? '1 mes' : `${num(x.meses)} meses`}</em><p class="efectos">${efectos(x.m)}</p></div>`).join('')}</div>` : ''}
  <h3>Tus ministros <em>${pts(P.sueldos())} al mes</em></h3><p class="nota">Dan ventajas y opinan en cada decisión. La última palabra es tuya. Nombrar a uno cuesta 6 puntos de política.</p>
  <div class="ministerios">${Object.entries(MINISTERIOS).map(([k, M]) => `<section><h4>${M.nombre}</h4><div class="sillon">${P.gabinete[k] ? `${retrato(P.gabinete[k])}<div><b>${M.gente[P.gabinete[k]].nombre}</b><p class="dice">«${P.informe(k)}»</p></div>` : `${vacante()}<p class="nota">Puesto libre. Elige a alguien.</p>`}</div>${Object.entries(M.gente).map(([id, g]) => `<button id="mi-${id}" data-a="nombrar" data-k="${k}" data-v="${id}" aria-pressed="${P.gabinete[k] === id}">${retrato(id)}<b>${g.nombre}, ${g.quien}</b><span>${g.texto}</span><small>Sabe ${'●'.repeat(g.saber)}${'○'.repeat(5 - g.saber)} · ${g.sueldo ? `${pts(g.sueldo)} al mes` : 'no cobra'}</small></button>`).join('')}</section>`).join('')}</div>
  <h3>Por qué los vecinos te apoyan o no</h3><p class="nota">Todos los alcaldes parten de 50. Toca un motivo para ir a donde se cambia.</p>${motivos(motivosVecinos(P))}
  ${et === 'tecnocracia' ? '' : `<h3>${et === 'democracia' ? 'Parlamento de la Zona' : 'Si se votara hoy'} <em>${ESCANOS} escaños</em></h3><p class="nota">${et === 'democracia' ? 'Hacen falta 50 votos. Lo que no apoya nadie más se pacta con puntos de política, y sale más caro. Hay elecciones cada cuatro años.' : 'Las elecciones son en junio de 1977. Si otro partido saca más que tú, gobernará cuatro años y tú pasarás a la oposición.'}</p>`}
  <h3>Quién manda en Madrid <em>relación: ${num(P.madrid)}</em></h3>${barra(P.madrid, P.madrid < 25 ? 'mal' : '')}${independiente(P) ? '<p class="nota">Ya no manda aquí, pero sigue siendo el vecino más grande.</p>' : ''}<div class="sillon madrid">${FOTO_MADRID[m.nombre] ? retrato(FOTO_MADRID[m.nombre]) : vacante()}<div><b>${m.nombre}</b><p>${m.cargo[0].toUpperCase()}${m.cargo.slice(1)}. ${m.hecho}</p></div></div><p class="nota">Efecto en el juego (inventado): ${m.ventaja}</p>`;
}

function normas(P, sel) {
  const dem = P.regimen() === 'democracia', hay = P.capitulos.includes('grupos');
  return `${hay ? pleno(P) : ''}<h3>Qué se puede hacer y decir</h3><p class="nota">${dem ? 'Ahora las leyes pasan por el Parlamento.' : 'Mandas tú. A más libertad, más contentos los vecinos y menos Madrid.'} Si los que más pesan están en contra, sale más caro. Tienes ${num(P.influencia)} puntos de política.${hay ? ' Toca una norma para ver cómo quedaría la votación.' : ''}</p>
  <div class="leyes">${Object.entries(LEYES).filter(([, L]) => !L.ayuda).map(([k, L]) => `<section><h4>${L.nombre}</h4><div class="niveles">${L.niveles.map((n, i) => { const c = P.costeLey(k, i), on = P.leyes[k] === i, mira = sel?.k === k && sel.n === i && !on; return `<button id="le-${k}${i}" data-a="${hay ? 'verLey' : 'ley'}" data-k="${k}" data-v="${i}" ${mira ? 'class="mira" ' : ''}aria-pressed="${on}" ${!hay && !on && P.influencia < c ? 'disabled' : ''}><b>${n}</b><span>${L.textos[i]}</span>${on ? '' : `<span class="bandos">${bandos(P.gustos(k, i))}</span>`}<small>${on ? 'En vigor' : P.cortes.curso?.k === k && P.cortes.curso.nivel === i ? 'En el pleno' : hay ? `${votos(P, k, i)} de ${dem ? 99 : 100} a favor` : `${c} de política`}</small></button>`; }).join('')}</div>${hay && sel?.k === k ? estudiar(P, sel) : ''}</section>`).join('')}</div>
  <h3>Ordenanzas <em>${P.ordenanzas.length} de 3</em></h3><div class="ordenanzas">${Object.entries(ORDENANZAS).map(([k, o]) => { const on = P.ordenanzas.includes(k), c = o.inf + P.pactar(o.g), no = !on && (P.influencia < c || P.ordenanzas.length >= 3); return `<button id="or-${k}" data-a="ordenanza" data-v="${k}" aria-pressed="${on}" ${no ? 'disabled' : ''}><b>${o.nombre}</b><span>${o.texto}</span><small>${on ? 'En vigor. Toca para retirarla' : `${c} de política`}</small></button>`; }).join('')}</div>
  <p class="nota">Qué se construye en cada parcela (altura y vivienda barata, normal o cara) se elige con la herramienta Zonas. Los impuestos están en Economía.</p>`;
}

/** Qué hacer cuando algo todavía no se puede: una frase y, si hay sitio adonde ir, un botón. */
function comoSeHace(no, id, lista, accion) {
  if (!no || no === 'Hecho' || no === 'Elegiste el otro camino') return '';
  const falta = [...(lista[id].pide ?? []), ...(lista[id].pideUno ?? [])][0], b = (a, v, t) => `<button data-a="${a}" data-v="${v}">${t}</button>`;
  const [t, x] = /^Antes/.test(no) && falta ? ['Este va detrás de otro. Haz primero el anterior.', b(accion, falta, `Ver «${lista[falta].nombre}»`)] : /desarrollo|política|sociedad/.test(no) ? ['Los puntos entran cada mes según cómo vaya la ciudad, y con los logros.', b('panel', 'avance', 'Ver cómo se ganan')] : /dinero/.test(no) ? ['Espera a que entre más dinero, sube un impuesto o pide un préstamo.', b('ir', 'cuentas', 'Ir a Cuentas')] : /vecinos/.test(no) ? ['Hacen falta más casas y más trabajo.', b('ir', 'zona', 'Pintar suelo')] : /Madrid/.test(no) ? ['Madrid tiene que confiar más en ti. Lo ves en Gobierno.', b('ir', 'gobierno', 'Ver Gobierno')] : /marcha/.test(no) ? ['Solo se hace uno a la vez. Cuando acabe el de ahora podrás empezar otro.', ''] : ['Se abrirá más adelante, según avance la historia.', b('panel', 'avance', 'Ver Avance')];
  return `<div class="como"><p><b>Cómo se consigue.</b> ${t}</p>${x}</div>`;
}
const detalle = (s, coste, boton, accion, v, no, anyo, lista, ver) => `<article class="proyecto"><h3>${s.nombre}</h3><p class="nota">${coste}</p>${no === 'Hecho' ? '<p class="ya">Hecho</p>' : `<button data-a="${accion}" data-v="${v}" class="fuerte grande" ${no ? 'disabled' : ''}>${no || boton}</button>`}${comoSeHace(no, v, lista, ver)}${portada(v, s.efecto, s.real, anyo)}</article>`;
/** Botones para saltar de una rama del árbol a otra. */
const saltos = (ramas) => `<div class="saltos"><span>Ir a</span>${ramas.map(([n, c]) => `<button data-a="rama" data-v="${c * 178}">${n}</button>`).join('')}</div>`;

function proyectos(P, sel) {
  const s = PROYECTOS[sel];
  const ramas = [['El río', 0, 2], ['Trabajo', 2, 3], ['La ciudad', 5, 2], ['Democracia', 3, 1, 3], ['Trenes y vuelos', 7, 2]];
  return `<p class="nota">Toca uno y dale a <b>Empezar</b>. Va uno cada vez. Los unidos con línea naranja se excluyen: eliges un futuro y pierdes el otro. El árbol se mueve arrastrando.</p>${saltos(ramas)}
  <div class="dos">${arbol(PROYECTOS, { hechos: P.hechos, pega: (id) => P.pega(id), sel, accion: 'ver', alto: 5, pie: (p) => (p.desde && P.anyo() < p.desde ? `Desde ${p.desde}` : p.cap && !P.abierto(p.cap) ? 'Más adelante' : `${p.meses} meses`), avance: (p) => barra((P.enCurso.lleva / p.meses) * 100, 'bien'), ramas })}
  ${s ? detalle(s, `Cuesta ${pts(s.dinero)} y ${s.inf} de desarrollo${P.pactar(s.g) ? `, más ${P.pactar(s.g)} de política para pactar` : ''}. Tarda ${s.meses} meses.`, SITIOS[sel] ? 'Elegir dónde va' : 'Empezar este proyecto', 'empezar', sel, P.pega(sel), P.anyo(), PROYECTOS, 'ver') : ''}</div>
  <h3>Planes de ciudad</h3><p class="nota">Se pueden repetir. Uno cada ${PLAN.espera} meses, ${PLAN.puntos} puntos de desarrollo. El efecto dura tres años.</p>
  <div class="planes">${Object.entries(PLANES).map(([k, x]) => { const no = P.pegaPlan(k); return `<section class="tipo" style="--c:#e8730c"><b>${x.nombre}</b><p>${x.texto}</p><button data-a="plan" data-v="${k}" ${no ? 'disabled' : ''}>${no || pts(P.precioPlan(k))}</button></section>`; }).join('')}</div>`;
}

function fiestas(P, sel) {
  const s = FIESTAS[sel];
  return `<p class="nota">Se desbloquean al momento y no ocupan tu proyecto. Hace falta gente, algo de dinero y ganas.</p>
  <div class="dos">${arbol(FIESTAS, { hechos: P.fiestas, pega: (id) => P.pegaFiesta(id), sel, accion: 'verFiesta', alto: 3, pie: (p) => `${num(p.pob)} vecinos` })}
  ${detalle(s, `Cuesta ${pts(s.dinero)} y ${s.inf} de sociedad.`, 'Desbloquear', 'fiesta', sel, P.pegaFiesta(sel), P.anyo(), FIESTAS, 'verFiesta')}</div>`;
}

const abreQue = (T) => (T.abre ?? []).map((k) => SERVICIOS[k].nombre.toLowerCase()).join(' y ');
/** La Politécnica: quién investiga, cuánto cobra y qué se está inventando. */
export function ciencia(P, sel = 'alta') {
  const C = P.ciencia, hay = plazas(P), quiere = quieren(P), T = TECNICAS[sel], no = P.pegaTecnica(sel), t = Math.max(1, ritmo(P)), dura = Math.ceil(T.trabajo / t), hecha = C.hechas.includes(sel);
  const freno = !hay ? 'Falta la Escuela Politécnica: es un proyecto, y luego se construye en Servicios.' : quiere < hay * 0.95 ? (titulados(P) < hay * 12 ? 'Faltan titulados: los dan los institutos y la vivienda media y cara.' : C.sueldo < 2 ? 'Hay sitio, pero fuera pagan mejor.' : 'Se irían llenando con más calidad de vida y alquileres más bajos.') : C.gente > hay * 0.92 ? 'Laboratorios llenos: con un instituto de investigación cabrían más.' : 'Van llegando poco a poco.';
  return `${cabeza('Ciencia')}<div class="cuerpo ancho">
  <div class="cifras">${[['Investigan', num(C.gente)], ['Plazas', num(hay)], ['Querrían venir', num(quiere)], ['Nóminas', `${pts(nomina(P))} al mes`]].map(([a, b]) => `<div><b>${b}</b><small>${a}</small></div>`).join('')}</div>
  <p class="nota">${freno}</p>
  ${C.curso ? `<div class="grupos uno"><div><b>En el laboratorio: ${TECNICAS[C.curso].nombre}</b><span>${num((C.llevo / TECNICAS[C.curso].trabajo) * 100)} %</span>${barra((C.llevo / TECNICAS[C.curso].trabajo) * 100, 'bien')}<small>${C.gente < 1 ? 'Parado: no queda nadie investigando.' : `Quedan unos ${mesesTecnica(P, C.curso)} meses a este ritmo.`}</small></div></div>` : ''}
  <h3>Cuánto cobran</h3><div class="planes tres">${SUELDOS.map(([n, m,, d], i) => `<section class="tipo" style="--c:#0f7a78"><b>${n}</b><p>${d}</p><button data-a="sueldoCiencia" data-v="${i}" aria-pressed="${C.sueldo === i}">${pts(m * (1 + (P.anyo() - 1970) * 0.012))} al mes</button></section>`).join('')}</div>
  <h3>Qué se puede investigar</h3>
  <div class="dos">${arbol(TECNICAS, { hechos: C.hechas, pega: (id) => P.pegaTecnica(id), sel, accion: 'verTecnica', alto: 5, dibujo: (id) => `<span class="emblema">${TECNICAS[id].abre && foto2(TECNICAS[id].abre[0]) ? `<img src="${foto2(TECNICAS[id].abre[0])}" alt="">` : pintado(TECNICAS[id].icono)}</span>`, pie: (p) => (P.anyo() < p.desde && !P.libre ? `Desde ${p.desde}` : `${pts(p.dinero)}`), avance: (p) => barra((C.llevo / p.trabajo) * 100, 'bien'), ramas: RAMAS })}
  <article class="proyecto tecnica"><h3>${T.nombre}</h3><p>${T.efecto}</p>${T.abre ? `<p class="nota">Abre: ${abreQue(T)}.</p>` : ''}<p class="real"><b>En la historia real.</b> ${T.real}</p>${hecha ? '<p class="nota"><b>Investigada.</b></p>' : `<p class="nota">Cuesta ${pts(T.dinero)} y ${T.puntos} de desarrollo. Con tu gente de ahora tardaría ${C.gente < 1 ? 'una eternidad' : dura > 24 ? `unos ${num(dura / 12)} años` : `unos ${dura} meses`}.</p><button data-a="investigar" data-v="${sel}" class="fuerte" ${no ? 'disabled' : ''}>${no || 'Investigar esto'}</button>`}</article></div></div>`;
}

export function mundo(P) {
  const r = P.riqueza(), aut = AUTONOMIA[P.autonomia];
  return `${cabeza('Mundo')}<div class="cuerpo">
  <h3>La Zona ante Madrid</h3><p>${P.futuro.estado !== 'zona' ? `<b>${ESTADOS[P.futuro.estado].nombre}.</b> ${ESTADOS[P.futuro.estado].texto}` : aut ? `<b>${aut.nombre}.</b> ${aut.texto}` : 'Existes por orden de Franco. Cuando cambie el Gobierno habrá que negociar qué eres.'}</p>
  <div class="grupos uno"><div><b>Riqueza propia</b><span>${num(r)}</span>${barra(r, r >= 55 ? 'bien' : '')}<small>${r >= 55 ? 'Eres rico: podrás exigir. A otros también les dará ideas.' : r >= 25 ? 'Vas tirando. Con buena relación aún se puede pedir mucho.' : 'Vives del dinero de Madrid. Así se negocia mal.'}</small></div>
  <div><b>Relación con Madrid</b><span>${num(P.madrid)}</span>${barra(P.madrid, P.madrid < 25 ? 'mal' : '')}<small>${P.regimen() === 'tecnocracia' ? 'Si baja de 20 mucho tiempo, mandan un interventor.' : 'Cuenta al negociar la autonomía.'}</small></div>
  <div><b>Tensión por las autonomías</b><span>${num(P.tension)}</span>${barra(P.tension, P.tension > 45 ? 'mal' : '')}<small>Sube si la Zona consigue lo que otros piden. Cambia la historia de España.</small></div></div>
  <h3>Relaciones</h3><p class="nota">Mandar una delegación cuesta ${pts(MISION.dinero)} y ${MISION.inf} puntos de política${P.regimen() === 'tecnocracia' ? '. Con Franco, a Madrid no le gusta que viajes por tu cuenta' : ''}.</p>
  ${Object.entries(EXTERIOR).map(([k, x]) => { const g = P.pegaViaje(k), v = P.exterior[k]; return `<div class="relacion"><div class="grupos uno"><div><b>${x.nombre}</b><span>${num(v)}</span>${barra(v, v < 35 ? 'mal' : v > 60 ? 'bien' : '')}<small>Quiere ${x.quiere}. ${x.efecto}</small></div></div><button id="vi-${k}" data-a="viajar" data-v="${k}" ${g ? 'disabled' : ''}>${g || 'Enviar delegación'}</button></div>`; }).join('')}
  ${P.abierto('tratados') ? acuerdos(P) : ''}
  <h3>Después de 2026</h3><p>${P.abierto('futuro') ? `<b>${ESTADOS[P.futuro.estado].nombre}.</b> ${ESTADOS[P.futuro.estado].texto}` : 'Cuando se acabe la historia que está en los libros, tocará decidir qué quiere ser la Zona: quedarse, una España federal o un país propio.'}</p></div>`;
}

/** Lo que tardan bomberos, ambulancias y policía, y dónde no llegan a tiempo. */
function urgencias(P, ver) {
  const l = Object.entries(CLASES).filter(([k]) => activa(P, k)); if (!l.length) return '';
  return `<h3 id="urgencias">Cuánto tardan las urgencias</h3><p class="nota">Salen del edificio más cercano por calle. El atasco las frena: los coches se apartan, pero no desaparecen.</p><div class="urgencias">${l.map(([k, C]) => {
    const U = P.urgencias.c[k], llega = cubierto(P, k), malo = llega < 0.9 ? peorSitio(P, k) : null, bases = llegadas(P, k).bases.length, abre = basesDe(k, P)[0];
    return `<section><b>${C.nombre}</b><strong class="${!bases || llega < 0.5 ? 'mal' : llega < 0.8 ? 'ojo' : 'bien'}">${U.media === null ? '<small>Sin avisos</small>' : `${num(U.media)}<small> min</small>`}</strong><p>${bases ? `Llegan a tiempo al ${num(llega * 100)} % de las casas. Lo justo son ${C.bien} minutos.` : `No hay ninguna base. ${{ fuego: 'Los incendios los apagan los vecinos a cubos.', salud: 'Al médico se va andando o en el coche de un primo.', robo: 'Los robos se denuncian en el bar.' }[k]}`}</p>${malo ? `<p class="nota">Donde más falta hace: ${esc(malo.calle)}, ${num(malo.gente)} vecinos.</p>` : ''}<div class="fila"><button data-a="calor" data-v="${k}" aria-pressed="${ver === k}">Ver en las calles</button>${malo ? `<button data-a="falta" data-v="${k}">Ir allí</button><button data-a="levanta" data-v="${abre}">Construir</button>` : ''}</div></section>`;
  }).join('')}</div>`;
}

export function trafico(P, ver) {
  const piden = P.abierto('rotonda') ? pidenRotonda(P) : [];
  const T = P.trafico, andada = P.masAndada(), peor = P.peorTramo(), fl = ['Al trabajo', 'De compras', 'Camiones'], tot = [0, 0, 0];
  for (const t of P.red.tramos.values()) t.flujo.forEach((v, i) => { tot[i] += v * t.largo; });
  const s = tot.reduce((a, b) => a + b, 0) || 1;
  const modos = [['A pie', T.andando], ['En transporte público', T.bus], ['En bici', T.bici ?? 0], ['En coche', T.coches], ['Trabaja desde casa', P.enCasa > 0.01 ? (P.enCasa / (1 - P.enCasa)) * (T.coches + T.andando + T.bus) * 0.6 : 0], ['Sin coche ni parada: comparten o caminan de más', T.apano ?? 0]], todos = modos.reduce((a, [, v]) => a + v, 0) || 1;
  return `${cabeza('Tráfico')}<div class="cuerpo">
  <p class="titular">${T.atasco < 0.04 ? 'La ciudad se mueve bien' : T.atasco < 0.14 ? 'Hay calles cargadas' : 'La ciudad está atascada'}</p>
  <div class="fila"><button data-a="calor" data-v="coches" aria-pressed="${ver === 'coches'}" class="fuerte">Ver los coches</button><button data-a="calor" data-v="pie" aria-pressed="${ver === 'pie'}" class="fuerte">Ver la gente a pie</button></div>
  <p class="escala"><i></i>${ver === 'pie' ? '<span>Vacía</span><span>Animada</span><span>No se cabe</span>' : '<span>Libre</span><span>Llena</span><span>Atascada</span>'}</p>
  ${urgencias(P, ver)}
  <h3>Cómo se mueve la gente</h3><ul class="cuentas">${modos.filter(([, v]) => v > 0.5).map(([n, v]) => `<li><span>${n}</span>${barra((v / todos) * 100)}<b>${num((v / todos) * 100)} %</b></li>`).join('')}</ul>
  <p class="nota">Nadie coge el coche por obligación: cada persona anda si está cerca, sube al transporte si para al lado de casa y del destino, pedalea si hay carril, y solo después mira si tiene coche. En coche se tarda de media ${num(T.media / 60, 1)} minutos.</p>
  <h3>Quién llena las calles</h3><ul class="cuentas">${fl.map((n, i) => `<li><span>${n}</span>${barra((tot[i] / s) * 100)}<b>${num((tot[i] / s) * 100)} %</b></li>`).join('')}</ul>
  ${peor ? `<h3>La calle más cargada</h3><p><b>${esc(peor.nombre || 'Calle nueva')}</b>: va al ${num(carga(peor) * 100)} % de lo que puede llevar.</p><button data-a="peor">Ir a verla</button>` : ''}
  ${piden.length ? `<h3>Cruces que piden rotonda</h3><p class="nota">Con rotonda se espera entre un 40 y un 65 % menos que en un cruce sin nada. Estos son los más cargados donde cabe.</p>${piden.map((q) => `<div class="linea"><span><b>${esc(q.nombres.join(' con ') || 'Calles nuevas')}</b> al ${num(q.carga * 100)} % · ${TAMANOS[q.e].nombre.toLowerCase()}</span><button data-a="verCruce" data-v="${q.n.id}">Ver</button><button data-a="ponRotonda" data-v="${q.n.id}" class="fuerte"${P.dinero < q.coste ? ' disabled' : ''}>Hacerla: ${pts(q.coste)}</button></div>`).join('')}` : ''}
  ${andada?.pie > 5 ? `<h3>La calle con más gente a pie</h3><p><b>${esc(andada.nombre || 'Calle nueva')}</b>: pasan ${num(andada.pie)} personas al día${cargaPie(andada) > 1 ? ' y no se cabe en la acera. Hazla peatonal' : andada.peatonal ? ' y es toda suya' : ''}.</p><button data-a="andada">Ir a verla</button>` : ''}
  <h3>Transporte público</h3><p class="nota">Con la herramienta Transporte, toca los cruces por donde pasa la línea. El autobús sirve a menos de ${TRANSPORTE.bus.radio} m de cada parada${P.abierto('tranvia') ? `, el tranvía a ${TRANSPORTE.tranvia.radio}` : ''}${P.abierto('metro') ? ` y el metro a ${TRANSPORTE.metro.radio}` : ''}.</p>
  ${P.lineas.map((l, i) => `<div class="linea"><i style="background:${COLOR_LINEA[i % COLOR_LINEA.length]}"></i><span><b>${TRANSPORTE[l.tipo ?? 'bus'].nombre} ${i + 1}</b> ${l.paradas.length} paradas, ${num(largoLinea(P, l) / 1000, 1)} km · ${num(l.gente ?? 0)} viajes${lleno(l) > 0.9 ? ' <em class="mal">va a reventar: pon más vehículos</em>' : lleno(l) < 0.12 && l.gente !== undefined ? ' <em>va casi vacía</em>' : ''}</span><button data-a="bus" data-l="${i}" data-v="-1" aria-label="Quitar un vehículo a la línea ${i + 1}">−</button><b>${l.buses}</b><button data-a="bus" data-l="${i}" data-v="1" aria-label="Poner un vehículo más en la línea ${i + 1}">+</button><button data-a="borrarLinea" data-l="${i}">Borrar</button></div>`).join('') || '<p>Todavía no hay ninguna línea.</p>'}
  <h3>Qué puedes hacer</h3><p>Abre otra calle para repartir los coches, convierte una calle en avenida, pon autobuses o acerca el trabajo a las casas. Quien vive a menos de medio kilómetro va casi siempre andando, y donde pasa gente las tiendas venden más. En Política puedes pasar el reparto a la noche.</p></div>`;
}

export const vecinos = (P) => `${cabeza('Vecinos')}<div class="cuerpo">${fichasVecinos(P)}</div>`;

export function historia(P) {
  const f = (m) => `${Math.floor(m / 12)}`;
  return `${cabeza('Historia')}<div class="cuerpo">
  <p class="titular">${f(P.mes())}</p>
  ${P.portadas.length ? `<h3>Portadas de cada década</h3><div class="fila">${P.portadas.map((D, i) => `<button data-a="verPortada" data-v="${i}">${D.decada}</button>`).join('')}</div>` : ''}
  <h3>Cómo ha crecido</h3>${evolucion(P, 1, 'Vecinos')}${evolucion(P, 8, 'PIB al año', 'mil')}${evolucion(P, 4, 'Apoyo', 'pct')}<h3>Lo que ha pasado en tu ciudad</h3><ol class="diario">${P.diario.map((d) => `<li><time>${f(d.mes)}</time><b>${esc(d.titulo)}</b><small class="${d.tipo}">${TIPO_SUCESO[d.tipo]}</small></li>`).join('') || '<li>De momento, nada. Pon el tiempo en marcha.</li>'}</ol>
  <h3>Quién mandaba de verdad en Madrid</h3>${MADRID.map((a) => `<p><b>${a.nombre}</b>, ${a.cargo}. ${a.hecho}</p>`).join('')}
  <h3>Qué es real y qué no</h3><p>Esto es una realidad alternativa: aquí Valencia no existe y Franco crea una zona económica que nunca hubo.</p>
  <p>Son reales el río, la costa, el trazado de Patraix, los cargos de Madrid y lo que pone «${TIPO_SUCESO.real}», aunque sus efectos en la Zona son inventados. La muralla de la Ciutat Vella sigue el trazado aproximado de la de 1356, que se derribó desde 1865; solo quedan las torres de Serrans y de Quart. La Albufera está más cerca que en la realidad.</p>
  <p>Son inventados tú, tu familia, el periódico, los empresarios con cadenas, las familias de Vecinos, la Unió Esportiva Patraix, los nombres de las tiendas, tus ministros, los partidos de la Zona, los precios y las empresas de los sucesos.</p></div>`;
}

export function partida(P, g, aviso) {
  return `${cabeza('Partida')}<div class="cuerpo">
  <p id="donde-guarda">${g.frase}</p>
  <div class="fila"><button data-a="guardar" class="fuerte">Guardar ahora</button>${g.ciudades > 1 ? '<button data-a="ventana" data-v="ciudades">Mis ciudades</button>' : ''}</div>
  <p class="nota" id="aviso-partida" role="status">${aviso ?? ''}</p>
  ${g.copias.length ? `<h3>Volver atrás</h3><p class="nota">La de ahora se guarda antes de cambiar.</p><div class="lista-elige">${g.copias.map((f) => `<button data-a="volver" data-v="${esc(f.k)}"><b>${COPIA[f.tipo]}</b><small>${esc(f.r?.fecha ?? '')}, ${num(f.r?.pob ?? 0)} vecinos, ${hace(g.ahora - f.t)}</small></button>`).join('')}</div>` : ''}
  <h3>Qué se puede usar</h3><p class="nota">${P.libre ? 'Todo abierto desde ya, sin esperar.' : 'Las cosas se van abriendo al crecer y con los años.'}</p><div class="fila"><button data-a="libre" ${P.libre ? '' : 'disabled'}>Poco a poco</button><button data-a="libre" ${P.libre ? 'disabled' : ''}>Todo abierto</button></div>
  <h3>Complejidad de la economía</h3><p class="nota">${COMPLEJIDAD[P.complejidad][1]}</p><div class="fila">${COMPLEJIDAD.map(([n], i) => `<button id="cx-${i}" data-a="complejidad" data-v="${i}" aria-pressed="${P.complejidad === i}">${n}</button>`).join('')}</div>
  <h3>Ajustes</h3><button data-a="ventana" data-v="opciones">Gráficos, sonido y controles</button>
  <h3>Llevarla a otro ordenador</h3><p class="nota">Copia el código y pégalo en el otro sitio.</p>
  <button data-a="copiar">Copiar código de la partida</button>
  <textarea id="codigo" rows="4" placeholder="Pega aquí un código de partida" aria-label="Código de partida"></textarea>
  <button data-a="pegar">Cargar este código</button>
  <h3>Empezar de cero</h3><button data-a="nueva">Nueva partida</button>
  <h3>Más</h3><button data-a="ventana" data-v="ayuda">Cómo se juega</button><button data-a="ventana" data-v="creditos">Créditos</button></div>`;
}

const CARA = Object.fromEntries(Object.values(MINISTERIOS).flatMap((M) => Object.entries(M.gente).map(([id, g]) => [g.nombre, id])));
export function suceso(s, consejo) {
  return `<article class="suceso ${s.carta ? 'carta' : ''}" role="dialog" aria-modal="true" aria-labelledby="t-suceso">${s.carta ? '' : '<div class="foto" role="img" aria-label="Foto de tu ciudad"></div>'}<small class="${s.tipo}">${TIPO_SUCESO[s.tipo]}${s.trama ? ` · Historia en ${s.trama[1]} partes, la ${['primera', 'segunda', 'tercera'][s.trama[0] - 1]}` : ''}</small><h2 id="t-suceso">${s.titulo}</h2><p>${s.texto}</p>${s.recuerda ? `<p class="recuerda"><b>Por lo de ${s.recuerda.anyo}:</b> ${s.recuerda.texto}</p>` : ''}${s.pilla ? `<p class="recuerda ${s.pilla.c}"><b>La Zona llega:</b> ${s.pilla.texto[0].toLowerCase()}${s.pilla.texto.slice(1)}</p>` : ''}${consejo ? `<p class="consejo">${CARA[consejo.nombre] ? retrato(CARA[consejo.nombre]) : '<span></span>'}<span><b>${consejo.nombre}, ${consejo.quien}, te aconseja:</b> «${s.op[consejo.op].t.replace(/ \(.*?\)|[«»]/g, '')}».</span></p>` : ''}<div>${s.op.map((o, i) => `<button data-a="responder" data-v="${i}" ${o.no ? 'disabled' : ''}>${conPrecio(o.t)}<span>${o.no || [o.e.dinero > 0 && !o.e.magnate && !/\(\+/.test(o.t) ? pts(o.e.dinero, true) : '', consecuencias(o.e), o.e.dinero && o.e.magnate ? `${pts(o.e.dinero)}` : '', o.ojo].filter(Boolean).join(' · ')}</span></button>`).join('')}</div></article>`;
}

function consecuencias(e) {
  const N = { influencia: 'política', madrid: 'Madrid', corrupcion: 'corrupción', tension: 'tensión', malestar: 'malestar', crimen: 'delincuencia', abusos: 'trapos sucios', soberania: 'independentismo', ciencia: 'investigadores', ...Object.fromEntries([...Object.entries(GRUPOS).map(([k, g]) => [k, g.nombre.toLowerCase()]), ...Object.entries(EXTERIOR).map(([k, g]) => [k, g.nombre])]) }, l = [];
  for (const [k, v] of Object.entries(e)) if (N[k] && v) l.push(`${N[k]} ${v > 0 ? '+' : '−'}${Math.abs(v)}`);
  for (const [k, v] of Object.entries(e.lago ?? {})) l.push(`${{ agua: 'agua limpia', palmar: 'El Palmar', saler: 'El Saler', llauradors: 'llauradors', patos: 'patos' }[k]} ${v > 0 ? '+' : '−'}${Math.abs(v)}`);
  if (e.plan?.meta) l.push(e.plan.meta > 1 ? 'se promete más' : 'la meta baja'); if (e.plan?.trampa) l.push('luce la mitad si se cumple');
  if (e.grande?.mal) l.push(e.grande.mal > 1 ? 'dos defectos para siempre' : 'un defecto para siempre'); if (e.grande?.para) l.push('la obra se para'); if (e.grande?.extra < 0) l.push('la obra sale más barata'); if (e.grandeBien) l.push('un defecto menos');
  if (e.carbon) l.push(`${e.carbon} meses sin recibir carbón`);
  if (e.lagoObra) l.push('protege el lago'); if (e.lagoPaja) l.push('la paja se recoge');
  if (e.promesa) l.unshift('te comprometes: si no cumples, huelga');
  if (e.juicio) l.unshift('la mitad de las veces te condenan');
  if (e.avance) l.push('la investigación se retrasa');
  if (e.quema) l.push(e.quema > 1 ? 'arden varias tiendas' : 'arde alguna tienda');
  if (e.riada) l.push(e.riada > 0.5 ? 'mucha agua en las casas del río' : 'algo de agua en las casas del río');
  if (e.orden) l.push(['para', 'mando'].includes(e.orden[0]) ? { para: ['se persigue a los incontrolados', 'los incontrolados campan a sus anchas'], mando: ['la policía, a hablar primero'] }[e.orden[0]][e.orden[1]] : '');
  if (e.autonomia) l.unshift(AUTONOMIA[e.autonomia].texto.replace(/\.$/, ''));
  for (const v of [e.ley, e.ley2]) if (v) l.push(`${LEYES[v[0]].nombre.toLowerCase()}: ${LEYES[v[0]].niveles[v[1]].toLowerCase()}`);
  if (e.mod) l.push(`«${e.mod[0]}» durante ${e.mod[1]} ${e.mod[1] === 1 ? 'mes' : 'meses'}`);
  return l.join(' · ');
}

const INTRO = [
  ['El Pardo, enero de 1964', 'Franco quiere levantar el este de España. En el mapa, donde debería haber una gran ciudad, solo hay huerta, un río con mal genio y, en Patraix, una sedera sin obreros y una iglesia sin feligreses.'],
  ['La comida del domingo', 'Tú eres el cuñado de un amigo suyo. Llevas años diciendo en cada comida familiar: «Esto lo arreglo yo en cuatro días si estuviera en el Gobierno».'],
  ['El encargo', 'Franco, por no oírte más, firma un papel. Nace la Zona Económica de Valencia y queda en tus manos. Impuestos, obras, periódicos: decides tú. Nadie ha preguntado si sabes.'],
];
export function intro(i, nombre) {
  const [t, x] = INTRO[i], fin = i === INTRO.length - 1;
  return `<article class="suceso" role="dialog" aria-modal="true"><small class="inventado">Realidad alternativa</small><h2>${t}</h2><p>${x}</p>${fin ? `<label class="nombre">¿Cómo te llamas?<input id="nombre" maxlength="30" value="${esc(nombre)}" autocomplete="off"></label>` : ''}<div><button data-a="intro" class="fuerte">${fin ? 'Tomar posesión' : 'Seguir'}</button>${fin ? '' : '<button data-a="intro" data-v="saltar">Saltar la historia</button>'}</div></article>`;
}
