// Arranque y bucle del juego: une la simulación, la vista y la interfaz.
import { TECNICAS } from './simulacion/ciencia.js';
import { Partida, PRECIO_MURO } from './simulacion/partida.js';
import { AEROPUERTO, ANCHO_VIA, curva, pasosNivel, VIAS } from './simulacion/vias.js';
import { buscarSitio, puertaDe, SITIOS } from './simulacion/sitios.js';
import { TIPOS, ZONA } from './simulacion/red.js';
import { alcance, BIENES, caben, CLASES_CASA, CULTIVOS, EMPLEO, SERVICIOS, ganaUno, URGE } from './simulacion/economia.js';
import { AUTONOMIA, ETAPAS, LEYES, PROYECTOS } from './simulacion/politica.js';
import { carga, cargaPie } from './simulacion/trafico.js';
import { llega, faltaRed } from './simulacion/redes.js';
import { quienVive, vecinosDe } from './simulacion/trabajo.js';
import { RAMOS } from './simulacion/industria.js';
import * as C from './simulacion/comercio.js';
import * as PU from './simulacion/puerto.js';
import { firmar, romper } from './simulacion/plan.js';
import { cortarCinta, empezarGrande, pararGrande, sitioDe } from './simulacion/grandes.js';
import { cambiarLago, comprarLago, empezarObra, ponerBarca } from './simulacion/albufera.js';
import { abrirRuta, cerrarRuta } from './simulacion/aerolineas.js';
import { tratoExpats } from './simulacion/expats.js';
import { traerEmpresa } from './simulacion/empresas.js';
import { cambiarOrden } from './simulacion/orden.js';
import { borrarDistrito, nuevoDistrito, repartirNormas } from './simulacion/distritos.js';
import { darPaso, ESTADOS, PASOS as PASOS_FUTURO } from './simulacion/futuro.js';
import { FAMILIAS, losDe } from './simulacion/familias.js';
import { ahora as aguaAhora, caudal, correr, DURA } from './simulacion/agua.js';
import { apuntarEnsayo, ensayo, pasada, PRECIO_ESTUDIO } from './simulacion/riadas.js';
import { exige } from './simulacion/barrios.js';
import { rotulo } from './simulacion/callejero.js';
import { portadaDecada } from './interfaz/vecinos.js';
import { periodico } from './interfaz/periodico.js';
import { cadenaDe, MAGNATES, marca } from './simulacion/magnates.js';
import { CAPITULOS, DECADAS, LOGROS, PUNTOS } from './simulacion/avance.js';
import { pactarCon, romperPacto } from './simulacion/rumbo.js';
import { gesto, proponer, recibir, retirar } from './simulacion/cortes.js';
import { sirena, alternar, ambiente, subir, suena, suenaAlgo, volumen } from './interfaz/sonido.js';
import { CLASES, peorSitio } from './simulacion/urgencias.js';
import { cargarModelos } from './vista/modelos.js';
import { Escena } from './vista/escena.js';
import { cicloDe, momento } from './vista/horas.js';
import { CATALOGO, DENSIDAD, Herramientas } from './interfaz/herramientas.js';
import '@fontsource/alegreya-sans/latin-500.css';
import '@fontsource/alegreya-sans/latin-500-italic.css';
import '@fontsource/alegreya-sans/latin-700.css';
import '@fontsource/barlow-condensed/latin-500.css';
import '@fontsource/barlow-condensed/latin-600.css';
import '@fontsource/barlow-condensed/latin-700.css';
import { DIBUJO_PUNTOS, escudo, pintado } from './interfaz/arte.js';
import { Mapita } from './interfaz/mapita.js';
import * as menus from './interfaz/menus.js';
import * as paneles from './interfaz/paneles.js';
import { mesesCarbon, RESERVAS } from './simulacion/carbon.js';
import { ESCALONES } from './vista/calidad.js';
import { dejarRecado, recado, RECADOS } from './simulacion/recados.js';
import { fichaObras } from './interfaz/obras.js';
import { motivosDemanda } from './simulacion/motivos.js';
import { Tablon } from './simulacion/avisos.js';
import { enMarcha, pendientes } from './simulacion/pendientes.js';
import { mejorable, mejorar, modernizar, modernizarTodo, ser } from './simulacion/mejoras.js';
import { barra, enEuros, enMoneda, esc, icono, kilo, num, ponMoneda, pts } from './interfaz/formato.js';
import { ficha, PALABRAS } from './interfaz/conceptos.js';
import { Globos } from './interfaz/globos.js';
import { animarGraficas } from './interfaz/graficas.js';
import { rescatarClics } from './interfaz/clic.js';
import { alJugar, cambia as cambiaPantalla, prefiere } from './interfaz/completa.js';
import { frase, Guardado } from './guardado/guardado.js';
import { duda, MAL, resuelve } from './guardado/cartas.js';

const $ = (i) => document.getElementById(i), CLAVE = 'esto-lo-arreglo-yo', RITMO = [0, 5, 2, 0.6]; // segundos por semana de juego
const PASOS = [
  ['Esto es todo lo que hay', `Una sedera, una iglesia, un pozo y huerta. Ni una casa. ${matchMedia('(pointer: coarse)').matches ? 'Arrastra con un dedo para moverte y usa dos para acercarte o girar.' : 'Arrastra para moverte, rueda para acercarte y botón derecho para girar.'}`],
  ['Abre tu primera calle', 'Pulsa Calles. Toca la calle de la plaza y después toca donde quieras llegar. ' + (matchMedia('(pointer: coarse)').matches ? 'Con el ✓ se paga y se construye; con la ✗ se sale. ' : '') + 'Se endereza sola; en el menú también hay curvas y manzanas enteras. El agua y la luz van por las calles; los caminos de tierra no llevan nada.'],
  ['Trae la luz', 'Pulsa Luz y pon una fábrica de luz junto a una calle, algo apartada porque echa humo. Quema carbón: Madrid te ha dejado 120 toneladas. Agua ya tienes: la del pozo.'],
  ['Pinta suelo para casas', 'Pulsa Zonas y arrastra sobre las parcelas de tus calles. Casas primero: la sedera busca obreros y no tienen dónde vivir.'],
  ['Pon el tiempo en marcha', 'Pulsa el triángulo de arriba a la derecha. Las casas se levantan solas.'],
  ['Mira una casa', 'Con Mirar, toca cualquier edificio: verás quién vive, qué hace y qué le falta.'],
  ['La historia la mueves tú', 'Abre Avance. Aquí el año no corre solo: avanza cuando gastas puntos de desarrollo, política y sociedad.'],
];
/** Qué botón se ilumina con cada cosa que se desbloquea. */
const DONDE = { enlace: 'luz', poste: 'luz', nuclear: 'luz', marina: 'luz', termosolar: 'luz', fusion: 'luz', tanque: 'servicio', inundable: 'servicio', salto: 'luz', bomberos: 'servicio', biblioteca: 'servicio', deporte: 'servicio', hospital: 'servicio', potabilizadora: 'agua', depuradora: 'agua', desaladora: 'agua', incineradora: 'luz', molino: 'luz', gas: 'luz', solar: 'luz', zona2: 'zona', zona3: 'zona', d2: 'zona', d3: 'zona', e2: 'zona', escuela: 'servicio', parque: 'servicio', ambulatorio: 'servicio', mercado: 'servicio', semaforo: 'calle', rotonda: 'calle', calle2: 'calle', calle3: 'calle', deposito: 'agua', bombeo: 'agua', subestacion: 'luz', termica: 'luz', ramos: 'economia' };

const ANILLO = (r, R) => `M${20 - R} 16A${R} ${R} 0 1 1 ${20 + R} 16A${R} ${R} 0 1 1 ${20 - R} 16M${20 - r} 16A${r} ${r} 0 1 1 ${20 + r} 16A${r} ${r} 0 1 1 ${20 - r} 16`;
const DIBUJOS = { gira: 'M30 16A10 10 0 1 1 26.5 8.5M27.5 2.5V9.5H20.5', rot: `${ANILLO(5, 11)}M1 16H9M31 16H39`, 'rot2.5': ANILLO(2.5, 7), rot5: ANILLO(4.5, 9.5), rot9: ANILLO(7, 12), rot16: `${ANILLO(5.5, 14)}M10.5 16A9.5 9.5 0 0 1 29.5 16`, 'c-jardin': 'M4 27H36M20 27V15M20 15C14 15 13 7 20 5C27 7 26 15 20 15M10 27V22M30 27V22', 'c-naranjos': 'M4 28H36M12 28V18M28 28V18M12 18A6 6 0 1 1 12.1 18M28 18A6 6 0 1 1 28.1 18', 'c-palmeras': 'M10 29H32M20 29C21 20 20 16 20 11M20 11C14 6 9 9 8 14M20 11C26 6 31 9 32 14M20 11C17 4 12 3 9 5M20 11C23 4 28 3 31 5', 'c-azulejo': 'M8 5H32V24H8ZM8 14.500H32M20 5V24M14 29H26', 'c-fuente': 'M5 23H35L31 29H9ZM20 23V13M20 13C14 7 9 12 9 19M20 13C26 7 31 12 31 19M20 13V5', 'c-noria': 'M7 16A13 13 0 1 1 33 16A13 13 0 1 1 7 16M20 3V29M7 16H33M11 7L29 25M29 7L11 25', 'c-barca': 'M3 19C10 23 30 23 37 17L31 28H10ZM19 20V4L30 16H19', 'c-escultura': 'M12 29H28M16 29C8 16 30 18 22 4C34 10 32 22 24 29', poste: 'M12 30L20 3L28 30M10 10H30M13 17H27M15 24L26 17M25 24L14 17M2 13Q6 17 10 10M38 13Q34 17 30 10', estudio: 'M4 26C10 18 14 18 20 24S32 28 37 20M8 8H30M8 13H22', dique2: 'M4 28L14 20H26L36 28Z', dique4: 'M4 28L15 13H25L36 28Z', dique6: 'M4 28L17 5H23L36 28Z', canal: 'M3 10H11L15 24H25L29 10H37', balsa: 'M3 8H8L12 27H28L32 8H37M12 18H28', allanar: 'M3 22H37', n0: 'M3 22H37M3 28H37', n1: 'M2 27C10 27 10 12 18 12H22C30 12 30 27 38 27M20 13V28', n2: 'M2 28C10 28 9 6 17 6H23C31 6 30 28 38 28M20 7V28M8 17H32', 'n-1': 'M2 8C10 8 10 23 18 23H22C30 23 30 8 38 8M12 8H28','recta': 'M4 26L36 6', 'curva': 'M4 28C4 14 14 6 36 6', 'manzanas': 'M5 5h30v22H5zM20 5v22M5 16h30', 'mano': 'M4 26l9-13 8 7 15-14'}; // iconos de las formas de calle

const juego = {
  dedo: matchMedia('(pointer: coarse)').matches,
  P: null, fallos: new Set(), plegado: false, vel: 0, nuevas: new Set(), panel: null, sel: null, selFiesta: 'fallas', selLey: null, pestana: 'gobierno', pestanaEco: 'cuentas', intro: null, calor: false, pendientes: [], capas: [], pestanaOp: 'graficos', aviso: null, pila: [], dichos: new Set(), cual: null, lista: [], codigoAviso: '',

  // ---- pintar la interfaz ----
  barra() {
    const { P } = this, f = P.confianza(), et = P.regimen(), esc99 = et !== 'tecnocracia' && (et === 'democracia' ? P.parlamento : P.encuesta()).escanos.tuyo;
    const dato = (id, a, v, ic, b, ficha, clase = '') => `<button class="${clase}" id="${id}" data-a="${a}" data-v="${v}" data-d="${ficha}">${pintado(ic)}${b}</button>`, C = 'M5 4h5l7 8-7 8H5l6-8z';
    $('barra').innerHTML = `<button class="puntos" id="b-puntos" data-a="panel" data-v="avance" data-d="puntos">${Object.keys(PUNTOS).map((k) => `<span>${pintado(DIBUJO_PUNTOS[k])}${num(Math.floor(P.puntos[k]))}</span>`).join('')}</button>
    ${dato('b-pob', 'eco', 'trabajo', 'gente', num(P.pob), 'pob')}
    ${dato('b-dinero', 'panel', 'economia', 'dinero', `<span class="${P.dinero < 0 ? 'mal' : ''}">${pts(P.dinero)}</span><small class="${P.saldo < 0 ? 'mal' : 'bien'}">${pts(P.saldo, true).replace(/ (pts|€)$/, '')}</small>`, 'dinero')}
    ${dato('b-pib', 'eco', 'pib', 'pib', pts(P.pib * 1000), 'pib', 'ancha')}
    ${dato('b-paro', 'eco', 'trabajo', 'maletin', `<span class="${P.paro > 9 ? 'mal' : ''}">${num(P.paro, 1)} %</span>`, 'paro', 'ancha')}
    ${dato('b-confianza', 'panel', P.abierto('politica') ? 'politica' : 'avance', 'corazon', `<span class="${f < 32 ? 'mal' : ''}">${num(f)} %</span>`, 'apoyo')}
    ${dato('b-madrid', 'panel', P.abierto('mundo') ? 'mundo' : 'avance', et === 'tecnocracia' ? 'madrid' : 'urna', et === 'tecnocracia' ? `<span class="${P.madrid < 28 ? 'mal' : ''}">${num(P.madrid)} %</span>` : `${esc99} de 99`, et === 'tecnocracia' ? 'madrid' : 'escanos')}`;
    $('reloj').innerHTML = `<button id="b-fecha" data-a="panel" data-v="avance" data-d="epoca"><b>${P.fecha()}</b><i id="hora"></i>${barra(P.progreso() * 100)}</button>
    <span class="otros"><button id="b-pantalla" data-a="pantalla" aria-label="Pantalla completa" data-g="Pantalla completa|Tecla F. Con la tecla H se esconden los mandos.">${icono(document.fullscreenElement ? 'encoger' : 'ampliar')}</button><button id="b-sonido" data-a="sonido" aria-label="${suenaAlgo() ? 'Quitar el sonido' : 'Poner el sonido'}">${icono(suenaAlgo() ? 'sonido' : 'silencio')}</button><button id="b-menu" data-a="ventana" data-v="pausa" aria-label="Menú">${icono('menu')}</button></span>
    <span class="marchas">${['M6 4h4v16H6zM14 4h4v16h-4z', C, `${C}M12 4h5l7 8-7 8h-5l6-8z`, `M1 4h5l6 8-6 8H1l5-8zM8 4h5l6 8-6 8H8l5-8zM15 4h4l5 8-5 8h-4l5-8z`].map((d, i) => { const n = ['Parar el tiempo', 'Velocidad normal', 'Deprisa', 'Muy deprisa'][i]; return `<button id="v-${i}" data-a="vel" data-v="${i}" aria-pressed="${this.vel === i}" aria-label="${n}" data-g="${n}|Tecla ${i || 'Espacio'}"><svg viewBox="0 0 24 24"><path d="${d}"/></svg></button>`; }).join('')}</span>`;
  },

  /** El reloj de la calle, de diez en diez minutos. */
  hora() {
    const h = this.vista.ambiente.reloj, e = $('hora'); if (!e) return;
    const t = h === null ? '' : `${Math.floor(h)}:${Math.floor((h % 1) * 6)}0`; if (e.textContent !== t) { e.textContent = t; e.dataset.g = t && `${momento(h)}|La hora solo cambia la luz y quién anda por la calle. Las cuentas de la ciudad son las del día entero. Se puede fijar en Opciones.`; }
  },

  herramientas() {
    $('guia').classList.toggle('corta', this.h.activa !== 'mirar');
    const h = this.h, c = CATALOGO[h.activa], op = c.op?.(this.P, h), filas = [[]];
    // lo que está cerrado no se enseña: solo una línea con lo próximo que se abre
    let luego = null; for (const o of op ?? []) if (!o) filas.push([]); else if (!o.no) filas.at(-1).push(o); else if (/^(Con|Desde) /.test(o.no)) luego ??= o; else if (o.no === 'Más adelante') continue; else filas.at(-1).push(o);
    const visibles = filas.filter((f) => f.length > 1 || (f.length && h.activa === 'servicio') || (f.length && filas.length === 1));
    const S = this.P.suministro[h.activa], falta = h.activa === 'rio' ? this.rio() : h.activa === 'zona' ? this.hacenFalta() : S && `<p class="suministro"><span>${h.activa === 'agua' ? 'Agua' : 'Luz'}: se gastan <b>${num(S.pide)}</b> de <b>${num(S.da)}</b> ${h.activa === 'agua' ? 'm³ al día' : 'kW'}</span>${barra(S.da ? (S.pide / S.da) * 100 : 0, S.pide > S.da * 0.9 ? 'mal' : 'bien')}</p>${h.activa === 'luz' ? this.carbon() : ''}`;
    const pon = op?.filter((o) => o && !o.no && o.v !== 'justo' && (o.si ?? String(h.opcion) === String(o.v))) ?? [];
    this.elegido = pon; const atras = $('deshacer'); atras.remove();
    $('herramientas').innerHTML = `<div class="tapas">${op && this.plegado && !this.dedo ? `<button class="elegido" data-a="desplegar">${pon.at(-1)?.foto ? `<img src="${pon.at(-1).foto}" alt="" draggable="false">` : ''}${pon[0]?.c ? `<i class="muestra" style="background:${pon[0].c}"></i>` : ''}<span>${pon.map((o) => o.t).join(' · ')}</span><b>Cambiar</b></button>` : falta || ''}${op && !this.plegado && luego ? `<p class="luego">Próximo: <b>${luego.t}</b>, ${luego.no.replace(/^Con/, 'con').replace(/^Desde/, 'desde')}</p>` : ''}${op && !this.plegado ? visibles.map((f) => `<div class="opciones">${f.map((o) => `<button ${o.tema ? 'class="tema" ' : ''}data-a="opcion" data-v="${o.v}" aria-pressed="${o.si ?? String(h.opcion) === String(o.v)}" ${o.no ? 'disabled' : ''}>${o.dibujo ? `<svg class="forma" viewBox="0 0 40 32"><path d="${DIBUJOS[o.dibujo]}"/></svg>` : ''}${o.foto ? `<img src="${o.foto}" alt="" draggable="false">` : ''}${o.c ? `<i class="muestra" style="background:${o.c}"></i>` : ''}<span>${o.t}<small>${o.no || o.s}</small></span></button>`).join('')}</div>`).join('') : ''}${this.dedo && h.activa !== 'mirar' ? '<div id="confirma"></div>' : ''}</div>
    <div class="principal">${Object.entries(CATALOGO).filter(([k]) => (k === 'sitio' ? h.activa === k || this.P.sitios.aeropuerto || this.P.sitios.trengrau : this.P.abierto(k === 'distrito' ? 'distritos' : k))).map(([k, v]) => `<button id="h-${k}" class="${this.nuevas.has(k) ? 'nueva' : ''}" data-a="herramienta" data-v="${k}" aria-pressed="${h.activa === k}">${pintado(k)}<span>${v.nombre}</span></button>`).join('')}</div>`; $('herramientas').firstElementChild.prepend(atras); this.confirma();
  },

  /** Encima de las zonas: qué suelo pide la ciudad ahora. Al tocarlo se explica. */
  hacenFalta() { const l = motivosDemanda(this.P).filter((d) => d.v > 25 && (d.k !== 'oficina' || this.P.abierto('zona6'))).sort((a, b) => b.v - a.v).map((d) => d.nombre.toLowerCase()); return `<p class="suministro piden"><span>${l.length ? `Hace falta: <b>${l.slice(0, 3).join(', ')}</b>` : 'Ahora no hace falta más suelo'}</span><button data-a="aviso" data-v="demanda">Por qué</button></p>`; },

  /** ¿Se juega con el dedo o con el ratón? Manda lo último que se haya usado. */
  conDedo(si) { if (this.dedo === si) return; this.dedo = si; this.herramientas(); },

  /** Móvil: la ✗ para salir, lo que se va a hacer con su precio y el ✓ para pagarlo. */
  confirma() {
    const e = $('confirma'); if (!e) return; const { h } = this, listo = h.pend && h.dicho, no = listo && h.dicho.mal && h.activa !== 'derribar', pinta = h.activa === 'zona' || h.activa === 'distrito', o = this.elegido ?? [], foto = o.at(-1)?.foto, op = CATALOGO[h.activa].op;
    const t = listo ? h.dicho.t : pinta ? 'Arrastra el dedo para pintar' : h.traza ? (h.inicio ? 'Ahora toca dónde acaba' : 'Toca dónde empieza') : { rio: 'Arrastra por donde va la obra', terreno: 'Toca el terreno que quieras', derribar: 'Toca lo que sobra', bus: 'Toca un cruce para la parada', calle: 'Toca la calle o el cruce' }[h.activa] ?? 'Toca dónde va';
    e.innerHTML = `<button class="no" data-a="fuera" aria-label="Salir"><svg viewBox="0 0 24 24"><path d="M5 5L19 19M19 5L5 19"/></svg></button><button class="que ${listo && no ? 'mal' : ''}" data-a="desplegar" ${op && this.plegado ? '' : 'disabled'}>${foto ? `<img src="${foto}" alt="" draggable="false">` : ''}<span>${t}${op && this.plegado ? `<small>${o.map((x) => x.t).join(' · ')} · <b>Cambiar</b></small>` : ''}</span></button>${h.activa === 'sitio' && h.opcion !== 'parking' ? '<button class="gira" data-a="girar" aria-label="Girar"><svg viewBox="0 0 24 24"><path d="M19 12a7 7 0 1 1-2.2-5.1M17.5 2.5v5h-5"/></svg></button>' : ''}${pinta ? '' : `<button class="si" data-a="confirma" aria-label="Construir aquí" ${listo && !no ? '' : 'disabled'}><svg viewBox="0 0 24 24"><path d="M4 13L10 19L20 6"/></svg></button>`}`;
  },

  /** Cuánto carbón queda y cuánto se guarda. */
  carbon() {
    const { P } = this, m = mesesCarbon(P); if (m === Infinity) return '';
    return `<p class="suministro"><span>Carbón: <b>${num(Math.round(P.carbon.t))} t</b>, para ${m < 1 ? 'menos de un mes' : m < 2 ? 'un mes' : m > 60 ? 'más de cinco años' : `${Math.floor(m)} meses`}${P.carbon.corte ? `. <b>Sin suministro ${P.carbon.corte} ${P.carbon.corte === 1 ? 'mes' : 'meses'}</b>` : ''}</span>${barra(Math.min(100, (m / 6) * 100), m < 2 ? 'mal' : 'bien')}<button data-a="reservaCarbon">Guardar siempre para ${P.carbon.reserva} ${P.carbon.reserva === 1 ? 'mes' : 'meses'}</button></p>`;
  },

  /** Recoge el menú de opciones para que se vea el mapa. El autobús no, porque ahí está el botón de terminar la línea. */
  plegar() { if (this.plegado || !CATALOGO[this.h.activa].op || ['bus', 'distrito'].includes(this.h.activa)) return; this.plegado = true; this.herramientas(); },

  /** Lo que se sabe de la próxima riada. */
  rio() {
    const { P } = this, m = P.faltaRiada(), R = P.rio; if (m === null) return '';
    return `<p class="suministro"><span>Próxima riada: <b>${m <= 1 ? 'este mes' : m < 24 ? `en ${m} meses` : `en ${Math.round(m / 12)} años`}</b>, ${num(caudal(R.n))} m³ por segundo. ${R.prot === null ? 'Encarga un estudio' : R.viejo ? `Se salvaba el <b>${R.prot} %</b>; has movido tierra: repite el estudio` : `Se salvaría el <b>${R.prot} %</b>`}</span>${barra(R.prot ?? 0, R.prot > 85 ? 'bien' : 'mal')}</p>`;
  },

  /** Un estudio es una riada de mentira que se calcula a trozos para no parar el juego. */
  estudiar() {
    const { P } = this; if (this.ensayo || P.crecida) return; if (P.dinero < PRECIO_ESTUDIO) return this.avisa('No hay dinero'); P.dinero -= PRECIO_ESTUDIO; suena('toque'); this.ensayo = ensayo(P); this.barra();
  },

  /** El agua avanza con el reloj de la pantalla, con un tope por fotograma para que no se atasque. */
  agua(dt) {
    const { P } = this, fin = performance.now() + 9;
    if (this.ensayo && P.crecida) { this.ensayo = null; this.nota = null; this.avisos(); }
    if (this.ensayo) { const c = this.ensayo; let ya = false; while (!ya && performance.now() < fin + 6) ya = correr(c, 12); this.nota = ya ? null : `Calculando por dónde entraría el agua: ${Math.round((c.paso / DURA) * 100)} %`; if (ya) { this.ensayo = null; const r = apuntarEnsayo(P, c); P.mapaRio = c.max; if (this.h.activa === 'rio') this.h.zonas(); this.herramientas(); this.nota = r.casas + r.negocios ? `Entraría en ${num(r.casas)} fincas y ${num(r.negocios)} negocios. En rojo, donde más cubre.` : 'La ciudad aguantaría sin mojarse.'; clearTimeout(this.relojNota); this.relojNota = setTimeout(() => { this.nota = null; this.avisos(); }, 9000); } this.avisos(); }
    const c = P.crecida, e = $('crecida'); if (!c) { if (!e.hidden) e.hidden = true; return; }
    this.debe = Math.min(60, (this.debe ?? 0) + dt * (this.deprisa ? 260 : 70)); let ya = false; while (!ya && this.debe >= 2 && performance.now() < fin) { ya = correr(c, 2); this.debe -= 2; }
    const Q = Math.round((c.Q * aguaAhora(c)) / 50) * 50, u = c.paso / DURA, t = `${Q}|${!!this.deprisa}`; e.hidden = false;
    if (t !== this.ultimaAgua) { this.ultimaAgua = t; e.innerHTML = `<b>${u < 0.3 ? 'El Turia sigue subiendo' : u < 0.46 ? 'El Turia, en lo más alto' : u < 0.8 ? 'El agua empieza a bajar' : 'El agua se retira'}</b><span>${num(Q)} m³ por segundo</span><i style="--u:${u * 100}%"></i><button data-a="deprisa" aria-pressed="${!!this.deprisa}">Más deprisa</button>`; }
    e.style.setProperty('--u', `${u * 100}%`);
    if (ya) { P.finCrecida(); this.deprisa = false; this.ultimaAgua = ''; this.vista.actualizar(P); this.todo(); }
  },

  secciones() {
    const D = this.P.demanda, n = { vivienda: ['Casas', 'casas', '#7cc24f'], comercio: ['Comercios', 'mercado', '#4fa6e6'], taller: ['Industria', 'pib', '#f0b429'], ...(this.P.abierto('zona6') ? { oficina: ['Oficinas', 'economia', '#35b5aa'] } : {}), huerta: ['Huerta', 'naranja', '#e8813a'] };
    $('secciones').innerHTML = [['avance', 'Avance'], ['economia', 'Economía'], ['politica', 'Política'], ['mundo', 'Mundo'], ['ciencia', 'Ciencia'], ['trafico', 'Tráfico'], ['vecinos', 'Vecinos'], ['periodico', 'Periódico'], ['historia', 'Historia'], ['partida', 'Partida']].filter(([k]) => this.P.abierto(k === 'periodico' ? 'vecinos' : k)).map(([k, t]) => `<button id="s-${k}" class="${this.nuevas.has(k) || (k === 'politica' && ['proyectos', 'fiestas', 'orden', 'distritos', 'futuro'].some((n) => this.nuevas.has(n))) ? 'nueva' : ''}" data-a="panel" data-v="${k}" aria-pressed="${this.panel === k}" aria-label="${t}" style="--c:${paneles.COLOR[k]}">${pintado({ vecinos: 'gente', periodico: 'telegrama', ciencia: 'birrete' }[k] ?? k)}<span>${t}</span></button>`).join('');
    if (this.cual === 'demanda') this.avisos();
    $('demanda').innerHTML = Object.entries(n).map(([k, [t, i, c]]) => `<span aria-label="${t}: ${num(D[k])} de 100">${pintado(i)}<span class="medidor"><i style="height:${Math.max(4, D[k])}%;background:${c}"></i></span></span>`).join('');
  },

  avisos() {
    const { P } = this, guiado = P.tutorial < PASOS.length, T = this.tablon ??= new Tablon(), { lista, hecho } = guiado ? { lista: [] } : T.mira(P); if (hecho) P.nota ??= hecho; this.lista = lista;
    if (P.nota) { this.nota = P.nota; P.nota = null; clearTimeout(this.relojNota); this.relojNota = setTimeout(() => { this.nota = null; this.avisos(); }, 9000); }
    const nuevo = lista.find((a) => !this.dichos.has(a.id)); for (const k of this.dichos) if (!lista.some((a) => a.id === k)) this.dichos.delete(k);
    if (nuevo) { this.dichos.add(nuevo.id); this.cual = nuevo.id; clearTimeout(this.relojCual); this.relojCual = setTimeout(() => { if (this.cual === nuevo.id) { this.cual = null; this.avisos(); } }, 14000); } // el nuevo se abre solo y luego queda su chapa
    const A = lista.find((a) => a.id === this.cual), lineas = [this.aviso && ['mal', this.aviso], G.mal && this.corre && ['mal', MAL], this.nota && !guiado && ['nuevo', this.nota]].filter(Boolean).slice(0, 1);
    const html = `${lineas.map(([c, t]) => `<p class="${c}">${esc(t)}</p>`).join('')}${lista.length ? `<div class="fila">${lista.map((a) => `<button class="chapita ${a.c}" id="av-${a.id}" data-a="aviso" data-v="${a.id}" aria-pressed="${A === a}" data-g="${esc(a.titulo)}|${esc(a.texto)}" aria-label="${esc(a.titulo)}">${pintado(a.pinta)}</button>`).join('')}</div>` : ''}${this.cual === 'demanda' && !guiado ? `<section class="pide"><b>Qué pide la ciudad</b>${motivosDemanda(P).filter((d) => P.demanda[d.k] !== undefined && (d.k !== 'oficina' || P.abierto('zona6'))).map((d) => `<p class="${d.v > 25 ? 'si' : ''}"><em>${d.nombre}: ${d.v > 60 ? 'hacen mucha falta' : d.v > 25 ? 'hacen falta' : d.v > -25 ? 'las justas' : 'sobran'}.</em> ${d.por}</p>`).join('')}<div class="fila"><button class="fuerte" data-a="ir" data-v="zona">Pintar zonas</button><button data-a="aviso" data-v="demanda">Cerrar</button></div></section>` : ''}${A && !this.aviso ? `<section class="${A.c}"><b>${esc(A.titulo)}</b><p>${esc(A.texto)}</p>${A.si ? `<small><i>Si no haces nada:</i> ${esc(A.si)}</small>` : ''}<div class="fila"><button class="fuerte" data-a="arregla" data-v="${A.id}">${A.boton}</button><button data-a="callaAviso" data-v="${A.id}">Ya lo sé</button></div></section>` : ''}`;
    if (html !== this.ultimoAviso) $('avisos').innerHTML = enMoneda(this.ultimoAviso = html);
  },

  /** El recado de ahora: quién pide qué, cuánto lleva y dónde es. */
  recado() {
    const { P } = this, e = $('recado'), r = P.tutorial >= PASOS.length ? recado(P) : null, f = P.recados.fin; this.vista.senalar(P);
    if (f && f !== this.pagado) { if (this.pagado !== undefined && P.luna() - f.luna < 2) { suena('logro'); e.innerHTML = `<div class="hecho"><small>Recado cumplido · +${pts(f.paga)}</small><b>${RECADOS[f.id].titulo}</b><p>${RECADOS[f.id].gracias}</p></div>`; e.hidden = false; this.finRecado = performance.now() + 11000; } this.pagado = f; } this.pagado ??= null;
    if (performance.now() < (this.finRecado ?? 0)) return; if (!r) { e.hidden = true; e.dataset.h = ''; return; }
    const v = (n) => (r.dinero ? pts(n) : `${n}${r.unidad ?? ''}`), h = `<div><i>${pintado(r.icono)}</i><small>${r.quien}</small><b>${r.titulo}</b><p>${r.texto}</p><p class="quiere">${r.pide}</p><div class="va"><span><i style="width:${Math.round((r.van / r.piden) * 100)}%"></i></span><em>${r.piden > 1 ? `${r.unidad ? r.van : v(r.van)} de ${v(r.piden)} · ` : ''}${r.queda === 1 ? 'queda 1 mes' : `quedan ${r.queda} meses`}</em></div><div class="fila"><button data-a="irRecado">Ver dónde</button><button data-a="dejarRecado">Ahora no</button></div><button class="pliega" data-a="pliegaRecado" aria-label="Encoger o abrir el recado"></button></div>`;
    if (e.dataset.h !== h) { if (!e.dataset.h || !e.dataset.h.includes(r.titulo)) { suena('toque'); e.classList.toggle('corto', innerWidth < 900); } e.dataset.h = h; e.innerHTML = h; } e.hidden = false;
  },

  /** Lo que has prometido: qué es, cuánto lleva y cuánto queda. Se puede encoger. */
  deberes() {
    const { P } = this, ya = P.tutorial >= PASOS.length, l = ya ? pendientes(P) : [], va = ya ? enMarcha(P) : [], e = $('deberes'); if (!l.length && !va.length) { e.hidden = true; e.dataset.h = ''; return; }
    const cerrada = this.sinDeberes ?? innerWidth < 900, urge = l.length && l[0].queda <= 3, h = `<button class="titulo ${urge ? 'urge' : ''}" data-a="deberes" aria-expanded="${!cerrada}" data-g="En marcha|Lo que está en obras, en el pleno o prometido. Toca cada cosa para ir a ella.">${pintado('telegrama')}<span>En marcha</span><b>${l.length + va.length}</b></button>${cerrada ? '' : `<ul>${va.map((d) => `<li class="va" data-a="ir" data-v="${d.ir}" role="button" tabindex="0"><small>${d.que}</small><em>${d.queda === null ? `${num(d.van * 100)} %` : d.queda <= 1 ? '1 mes' : `${num(d.queda)} meses`}</em><b>${d.titulo}</b>${barra(d.van * 100)}</li>`).join('')}${l.length && va.length ? '<li class="raya">Prometido</li>' : ''}${l.map((d) => `<li class="${d.queda <= 3 ? 'urge' : ''}"><b>${d.titulo}</b><em>${d.queda < 1 ? 'este mes' : d.queda === 1 ? '1 mes' : `${d.queda} meses`}</em><p>${d.pide}</p>${d.van === null ? '' : barra(d.van * 100, 'bien')}<small>${d.si}</small><button data-a="ir" data-v="${d.ir}">Ir a hacerlo</button></li>`).join('')}</ul>`}`;
    if (e.dataset.h !== h) { e.dataset.h = h; e.innerHTML = enMoneda(h); } e.hidden = false;
  },

  /** Una tira de papel con lo que se comenta. No para el tiempo; al tocarla te lleva allí. */
  radio() {
    const { P } = this, n = P.prensa[0], e = $('radio'); let r = P.gente.radio[0]; if (this.leido === undefined) this.leido = n?.luna ?? -1;
    const gorda = n && n.luna > this.leido && n.peso > 3; if (gorda) r = { luna: Math.max(n.luna, (this.oido ?? -1) + 1), titular: n.titular }; if (this.oido === undefined) this.oido = r?.luna ?? -1;
    if (!r || r.luna <= this.oido || performance.now() < (this.calla ?? 0) || this.panel || this.cual || P.tutorial < PASOS.length) return;
    if (gorda) this.leido = n.luna; else this.oido = r.luna; this.calla = performance.now() + 15000; const f = P.gente.familias.find((x) => x.id === r.de);
    e.innerHTML = gorda ? `<button data-a="panel" data-v="periodico" class="titular"><small>La Voz de la Zona</small><span>${esc(r.titular)}</span><b>Leer el periódico</b></button>` : `<button data-a="irRadio"><small>${f ? FAMILIAS[f.id].nombre : 'Se comenta'}</small><span>${esc(r.texto)}</span>${r.x !== undefined ? '<b>Ir a verlo</b>' : ''}</button>`; e.hidden = false;
    clearTimeout(this.relojRadio); this.relojRadio = setTimeout(() => { e.hidden = true; }, 12000);
  },

  avisa(t, dura = 3500) { this.aviso = t; suena('error'); this.avisos(); clearTimeout(this.relojAviso); this.relojAviso = setTimeout(() => { this.aviso = null; this.avisos(); }, dura); },

  /** Presenta los logros recién conseguidos, de uno en uno y sin parar la partida. */
  presentar() {
    const l = (this.P.recientes ?? []).splice(0);
    if (this.P.inventos?.length) { for (const id of this.P.inventos) for (const k of TECNICAS[id].abre ?? []) this.nuevas.add(DONDE[k] ?? 'servicio'); this.P.inventos = []; suena('campana'); this.herramientas(); this.secciones(); }
    if (l.length) { this.pendientes.push(...l); for (const id of l) for (const k of LOGROS.find((x) => x.id === id).abre) this.nuevas.add(DONDE[k] ?? (SERVICIOS[k] ? 'servicio' : k)); this.herramientas(); this.secciones(); }
    if (this.ensenando || !this.pendientes.length) return;
    const id = this.pendientes.shift(), L = LOGROS.find((x) => x.id === id), e = $('logro');
    if (!L) return;
    this.ensenando = true; suena(L.id === 'e_falla' ? 'petardos' : 'logro');
    e.innerHTML = `<i>${pintado('avance')}</i><div><small>Logro conseguido · +${pts(L.da)}</small><b>${L.nombre}</b><span>${enMoneda(L.texto)}</span></div>`; e.hidden = false;
    setTimeout(() => { e.hidden = true; this.ensenando = false; this.presentar(); }, 7000);
  },

  guia() {
    // lo que ya está hecho no se vuelve a pedir, aunque se haya hecho en otro orden
    const { P } = this, l = P.tutorial < PASOS.length ? [...P.red.parcelas.values()] : [], hechos = [false, false, l.some((p) => p.sv && SERVICIOS[p.sv].luz), l.some((p) => p.z === 1), P.semana > 0 && this.vel > 0];
    if (P.tutorial < PASOS.length && P.pob > 800) P.tutorial = PASOS.length;
    for (let k = P.tutorial; k < hechos.length; k++) if (hechos[k]) P.tutorial = k + 1;
    const i = this.P.tutorial, ver = i < PASOS.length;
    $('guia').hidden = !ver; document.body.classList.toggle('guiando', ver);
    if (ver) $('guia').innerHTML = `<h3>${PASOS[i][0]}</h3><p>${PASOS[i][1]}</p><div class="fila"><small>Paso ${i + 1} de ${PASOS.length}</small><span class="fila"><button data-a="saltar">Saltar la guía</button><button data-a="paso">Siguiente</button></span></div>`;
  },

  paneles() {
    const { P, panel } = this, e = $('panel');
    e.hidden = !panel; e.className = panel ?? ''; e.style.setProperty('--c', paneles.COLOR[panel] ?? '');
    if (!panel) return;
    const foco = document.activeElement?.id, c = e.querySelector('.cuerpo')?.scrollTop ?? 0, s = e.querySelector('.scroll')?.scrollLeft ?? 0, s2 = e.querySelector('.scroll')?.scrollTop ?? 0, s3 = e.querySelector('.pestanas')?.scrollLeft ?? 0, s4 = e.querySelector('.pestanas')?.scrollTop ?? 0;
    e.innerHTML = enMoneda(panel === 'politica' ? paneles.politica(P, this) : panel === 'economia' ? paneles.economia(P, this.pestanaEco, this.selRuta) : panel === 'avance' ? paneles.avance(P) : panel === 'ciencia' ? paneles.ciencia(P, this.selC) : panel === 'trafico' ? paneles.trafico(P, this.calor) : panel === 'partida' ? paneles.partida(P, { frase: frase(G), copias: G.yo ? G.copias(G.yo.id) : [], ciudades: G.todas().length, ahora: G.ahora() }, this.codigoAviso) : paneles[panel](P));
    e.querySelector('.cuerpo').scrollTop = c; const t = e.querySelector('.scroll'); if (t) { t.scrollLeft = s; t.scrollTop = s2; } const pe = e.querySelector('.pestanas'); if (pe) { pe.scrollLeft = s3; pe.scrollTop = s4; }
    globos.marca(e.querySelector('.cuerpo'));
    if (foco && e.querySelector(`#${CSS.escape(foco)}`)) $(foco).focus({ preventScroll: true });
  },

  cartel() {
    const { P } = this, s = P.fichaSuceso(), c = $('cartel');
    let html = '';
    if (!this.corre) html = ''; // en la portada la ciudad es solo el fondo
    else if (this.intro !== null) html = paneles.intro(this.intro, P.nombre);
    else if (s) html = paneles.suceso(s, P.consejo(s));
    else if (P.novedad) {
      const p = PROYECTOS[P.novedad], e = P.parlamento?.escanos.tuyo;
      const cap = P.novedad.startsWith('cap:') && CAPITULOS.find((c) => `cap:${c.id}` === P.novedad);
      html = P.novedad === 'golpe' ? `<article class="suceso"><small class="inventado">Tropiezo</small><h2>${P.golpe.titulo}</h2><p>${P.golpe.texto}</p><p class="real"><b>Y ahora qué.</b> ${P.golpe.sigue}</p><div><button data-a="seguir" class="fuerte">Seguir adelante</button></div></article>`
        : cap ? `<article class="suceso capitulo"><small class="proyecto">Algo nuevo</small><h2>${cap.titulo}</h2><p>${cap.texto(P)}</p><p class="real"><b>Qué puedes hacer.</b> ${cap.idea}</p><div><button data-a="capitulo" data-v="${cap.id}" class="fuerte">${cap.boton}</button><button data-a="seguir">Ahora no</button></div></article>`
        : p ? `<article class="suceso"><small class="proyecto">Proyecto terminado</small><h2>${p.nombre}</h2><p>${p.efecto}</p><p class="real"><b>En la historia real.</b> ${p.real}</p><div><button data-a="seguir">Seguir</button></div></article>`
        : P.novedad.startsWith('fut:') ? cartelFuturo(P, P.novedad.slice(4))
        : P.novedad === 'decada' ? portadaDecada(P.portadas.at(-1), { texto: `Empezar los ${DECADAS[P.decada].nombre.replace('Años', 'años').replace('El futuro', 'años que vienen')}` })
        : P.novedad === 'democracia' ? `<article class="suceso"><small class="inventado">Nueva época</small><h2>Te han votado</h2><p>${esc(P.nombre)}, el cuñado, gana unas elecciones de verdad: ${e} de 99 escaños. En la familia no salen de su asombro.</p><p>Desde hoy tus leyes y proyectos pasan por el Parlamento de la Zona. ${e >= 50 ? 'Tienes mayoría.' : 'No tienes mayoría: tocará pactar.'} Los impuestos no podrán pasar del 12 %.</p><p>En 1979 el nuevo Gobierno decidirá qué hace con la Zona. Llega rico o llega con amigos.</p><div><button data-a="seguir">Seguir gobernando</button></div></article>`
          : `<article class="suceso"><small class="inventado">Elecciones</small><h2>${P.novedad === 'vuelta' ? 'Vuelves al despacho' : 'Repites'}</h2><p>${e} de 99 escaños. ${P.autonomia ? `La Zona sigue adelante como «${AUTONOMIA[P.autonomia].nombre.toLowerCase()}».` : ''}</p><p>${P.novedad === 'vuelta' ? 'La silla sigue coja y han cambiado las cortinas. Vuelves a tocar impuestos y leyes.' : 'Cuatro años más para arreglarlo.'}</p><div><button data-a="seguir">Seguir gobernando</button></div></article>`;
    }
    if (!html && this.portada !== undefined && P.portadas[this.portada]) html = portadaDecada(P.portadas[this.portada], { cierra: 'cerrarPortada', texto: 'Cerrar' });
    if (!html && this.portada === 'hoy') html = periodico(P);
    html = enMoneda(html);
    if (html !== this.ultimoCartel) { c.innerHTML = this.ultimoCartel = html; globos.marca(c); const F = c.querySelector('.foto'); if (F) F.style.backgroundImage = `url(${this.vista.foto()})`; if (html) c.querySelector('button:not(:disabled)')?.focus({ preventScroll: true }); }
  },

  /** Pausa, opciones, ayuda y créditos: una sola ventana encima de todo. */
  ventana() {
    if (this.capas.at(-1) === 'duda' && !duda(G)) this.capas.pop();
    const e = $('ventana'), v = this.capas.at(-1), c = e.querySelector('.cuerpo')?.scrollTop ?? 0, igual = e.dataset.v === v, foco = document.activeElement?.dataset;
    e.innerHTML = !v ? '' : v === 'opciones' ? menus.opciones(this.vista.calidad, ESCALONES, this.pestanaOp, volumen(), this.corre ? this.P.complejidad : undefined, talla()) : v === 'pausa' ? menus.pausa(this.P, this.codigoAviso) : v === 'ciudades' ? menus.ciudades(G.todas(), G.yo?.id, G.ahora()) : v === 'duda' ? menus.duda(duda(G)) : menus[v](); e.dataset.v = v ?? '';
    if (igual && v) { e.firstChild.style.animation = 'none'; e.querySelector('.cuerpo').scrollTop = c; } if (v) ((igual && foco?.a && e.querySelector(`[data-a="${foco.a}"][data-v="${foco.v}"]${foco.k ? `[data-k="${foco.k}"]` : ''}:not(:disabled)`)) || e.querySelector('.cuerpo button:not(:disabled), .cerrar')).focus({ preventScroll: true });
  },

  /** Menú principal con una ciudad viva detrás. */
  menu() {
    $('menu').innerHTML = menus.principal(G.puesta?.ficha.r, G.todas().length); $('portada').hidden = false; $('portada').style.opacity = ''; $('portada').classList.add('lista'); document.body.classList.add('menu'); $('mapita').hidden = true; this.corre = false; this.cartel(); this.vista.ambiente.fija = cicloDe(19.2);
  },

  etiqueta(t, x, y, mal) { const e = $('etiqueta'); e.hidden = !t; if (!t) return; e.textContent = t; e.className = mal ? 'mal' : ''; e.style.left = `${Math.min(x, innerWidth - 240)}px`; e.style.top = `${Math.max(y, 110)}px`; },

  // ---- fichas al tocar el mapa ----
  mirar(p, t, m) {
    const { P } = this, f = $('ficha'), muro = P.red.muroEn(m.x, m.y), hito = Object.entries(P.red.mapa.hitos).find(([, [x, y, a]]) => Math.hypot(x - m.x, y - m.y) < a * 0.55);
    let h = '';
    const dl = (l) => `<dl>${l.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>`;
    if (muro && !hito) h = fichaMuro(P, muro); else if (hito) h = `<h3>${HITOS[hito[0]](P)[0]}</h3><p>${HITOS[hito[0]](P)[1]}</p>`;
    else if (p && p.z) {
      const de = p.z, V = de === ZONA.VIVIENDA, nombre = V ? [['', 'Casas en hilera', 'Bloque barato', 'Bloque alto y barato'], ['', 'Casas de pueblo', 'Finca de pisos', 'Finca alta'], ['', 'Chalet', 'Finca con terrazas', 'Torre con terrazas'], ['', 'Villa', 'Palacete', 'Torre de lujo']][p.e ?? 1][p.n] : de === ZONA.COMERCIO ? `«${cadenaDe(P, p.id) ? marca(P, cadenaDe(P, p.id)) : rotulo(p, P.anyo())}»` : de === ZONA.TALLER ? RAMOS[p.c ?? 0].taller : de === ZONA.OFICINA ? ['', 'Oficinas', 'Bloque de oficinas', 'Torre de oficinas'][p.n] : de === ZONA.HUERTA ? `Campo de ${['hortalizas', 'naranjos', 'chufa', 'arroz'][p.c ?? 0]}` : SERVICIOS[p.sv].nombre;
      const falta = [], agua = llega(P, p, 'agua'), luz = llega(P, p, 'luz'), fr = faltaRed(P, p);
      const fam = P.gente.familias.filter((q) => q.p === p.id && q.casa !== 'fuera');
      h = `<h3>${p.n ? nombre : p.obra ? 'En obras' : 'Suelo sin construir'}</h3><p>${V ? `Aquí viven ${vecinosDe(p.e ?? 1)}.` : de === ZONA.COMERCIO ? `${['', 'Tienda de barrio', 'Comercio con pisos', 'Oficinas y comercio'][p.n] || 'Comercio'} en ${esc(P.red.tramos.get(p.t)?.nombre || 'calle nueva')}. Vende a los vecinos y da trabajo.` : de === ZONA.OFICINA ? 'Seguros, bancos y gente que hace informes. Da trabajo a titulados, sin humo ni ruido.' : de === ZONA.TALLER ? (p.n ? RAMOS[p.c ?? 0].texto : 'Vendrá el ramo que mejor lo tenga en tu ciudad.') : de === ZONA.HUERTA ? 'Da de comer y necesita tres jornaleros.' : SERVICIOS[p.sv].texto}</p>`;
      if (!p.n && !p.obra && fr) falta.push({ calle: 'No llega ninguna calle: los caminos no llevan agua ni luz', agua: 'No queda agua para más edificios', luz: 'No queda luz para más edificios' }[fr]);
      if (p.n && de !== ZONA.HUERTA) { if (agua < 0.97) falta.push(agua ? `Agua: solo le llega el ${num(agua * 100)} %` : 'No tiene agua'); if (luz < 0.97) falta.push(luz ? `Luz: solo le llega el ${num(luz * 100)} %` : 'No tiene luz'); }
      const cad = de === ZONA.COMERCIO && cadenaDe(P, p.id); if (cad) h += `<p class="real"><b>De ${MAGNATES[cad].persona}.</b> Tiene ${P.magnates[cad].l.length} ${P.magnates[cad].l.length === 1 ? 'local' : 'locales'} en la ciudad.</p>`;
      if (fam.length) h += fam.map((q) => `<p class="real"><b>Aquí viven ${losDe(q)}.</b> ${esc(q.vida[0]?.[1] ?? '')}</p>`).join('');
      if (p.dano) falta.push(p.fuego ? (p.fuego === 2 ? 'Cerrado: se quemó y lo están arreglando' : 'Cerrado: ardió en los disturbios') : 'Está lleno de barro por la riada');
      const puestos = p.n && !V ? (de === ZONA.SERVICIO ? ser(p).empleo : EMPLEO[de][p.n]) : 0;
      if (puestos && p.o < puestos * 0.6) falta.push('Faltan trabajadores');
      if (p.n && V && !p.da && P.abierto('servicio')) falta.push('No hay escuela, jardín ni ambulatorio cerca');
      if (p.n && URGE.has(p.sv) && alcance(P, p) < ser(p).radio * 0.93) falta.push(`Calles despejadas: con los atascos llega a ${num(alcance(P, p))} m en vez de ${num(ser(p).radio)}`);
      if (p.n && V && (p.ruido ?? 0) > 13) falta.push('Demasiado ruido o humo');
      if (V && p.e === 3) h += `<div class="exige"><b>Lo que pide la gente con dinero</b><ul>${exige(p).map(([t, si, como]) => `<li class="${si ? 'si' : 'no'}">${t}${si ? '' : `<small>${como}</small>`}</li>`).join('')}</ul></div>`;
      if (p.n || (!p.obra && falta.length)) h += `<div class="falta ${falta.length ? '' : 'nada'}"><b>${falta.length ? 'Le falta' : 'No le falta nada'}</b>${falta.length ? `<ul>${falta.map((x) => `<li>${x}</li>`).join('')}</ul>` : ''}</div>`;
      if (p.n && V) h += dl([['Vecinos', `${num(p.o)} de ${caben(p)}`], ...quienVive(p).map(([a, b]) => [`· ${a}`, num(b)]), ['Calidad de vida', num(p.q)], ['Valor del suelo', num((p.v ?? 0) * 100)]]);
      else if (p.n && de === ZONA.HUERTA) h += dl([['Trabajan', `${num(p.o)} de 3`], ['Precio', `${kilo(P.precios[CULTIVOS[p.c ?? 0]])} el kilo`], ['Esta tierra da', `${num(C.tierra(CULTIVOS[p.c ?? 0], p.x, p.y) * 100)} %`]]);
      else if (p.n) h += dl([['Trabajan', `${num(p.o)} de ${puestos}`], ...(de === ZONA.SERVICIO ? [['Cuesta', `${pts(ser(p).mes)} al mes`], ...(URGE.has(p.sv) ? [['Llega hasta', `${num(alcance(P, p))} m`]] : []), ...(SERVICIOS[p.sv].gana ? [['Deja', `${pts(ganaUno(P, p.sv, p))} al mes`]] : []), ...(p.sv === 'politecnica' ? [['Investigan', num(P.ciencia.gente)]] : []), ...(p.sv === 'enlace' ? [['Red nacional', P.enchufada ? 'Unida' : 'Sin unir: tiende postes'], ['Se compra', `${num(P.fuera.compra)} kW`], ['Se vende', `${num(P.fuera.vende)} kW`]] : [])] : [['Valor del suelo', num((p.v ?? 0) * 100)]])]);
    } else if (t) { const c = carga(t); h = `<h3>${esc(t.nombre || 'Calle nueva')}</h3>${dl([['Tipo', TIPOS[t.tipo].nombre], ['Va al', `${num(c * 100)} %`], ...(t.bici ? [['Carril bici', 'Sí']] : []), ...(t.peatonal ? [['Peatonal', 'Sí']] : []), ...(t.tipo && !t.alto ? [['Pasan a pie', num(t.pie ?? 0)]] : []), ...(t.pasos ? [['Paso a nivel', t.pasos > 1 ? `${t.pasos}` : 'Sí']] : []), ['Al trabajo', num(t.flujo[0])], ['De compras', num(t.flujo[1])], ['Camiones', num(t.flujo[2])]])}${t.pasos && t.tipo ? '<p>Cuando pasa el tren hay que esperar. Un puente o un túnel lo arregla, pero cuesta bastante más.</p>' : ''}${c > 0.85 ? '<p>Va muy llena. Ensánchala o abre otra calle cerca.</p>' : ''}${t.tipo && cargaPie(t) > 1 ? '<p>La gente no cabe en la acera. En Calles puedes hacerla peatonal.</p>' : ''}`; }
    if (p && !hito && !muro) h += fichaObras(P, p); this.mirado = p?.id ?? null;
    f.hidden = !h; if (p?.n) this.hecho('mirar'); if (h) suena('toque');
    f.innerHTML = h && `${h}<button class="cerrar" data-a="cerrarFicha" aria-label="Cerrar">${icono('quitar')}</button>`;
  },

  /** Una obra pedida desde la ficha: se paga, suena y se vuelve a pintar lo que ha cambiado. */
  obra(id, f) { const p = this.P.red.parcelas.get(+id); if (!p) return; const mal = f(this.P, p); if (mal) return this.avisa(mal); suena('obra'); this.mirar(p, null, p); this.barra(); },

  /** El botón de deshacer: solo lo de las últimas semanas, para no borrar la historia. */
  volver() { const e = $('deshacer'); while (this.pila.length && this.P.semana - this.pila[0].semana > 4) this.pila.shift(); e.hidden = !this.pila.length || !!this.P.crecida || !!this.P.suceso; },
  deshace() {
    this.volver(); const f = this.pila.at(-1); if (!f || $('deshacer').hidden) return this.avisa('No hay nada que deshacer'); this.pila.pop(); let P; try { P = Partida.cargar(this.mapa, f.texto); } catch { return this.avisa('Eso ya no se puede deshacer'); }
    const op = this.h.opcion, k = this.h.activa; this.P = P; this.h.inicio = this.h.pend = null; $('ficha').hidden = true; this.vista.coches.vivos = []; this.vista.actualizar(P, true); this.vista.avisar(P); this.elegir(k, op); this.todo(); this.volver(); G.toca(); suena('derribar'); this.nota = 'Deshecho: el dinero ha vuelto.'; clearTimeout(this.relojNota); this.relojNota = setTimeout(() => { this.nota = null; this.avisos(); }, 2500); this.avisos();
  },

  // ---- órdenes ----
  elegir(k, op) { this.nuevas.delete(k); this.h.elegir(k, op); if (k !== 'mirar') $('ficha').hidden = true; this.herramientas(); this.vista.calles.verLineas(this.P, k === 'bus' || (this.panel === 'trafico')); this.elegirCapa(); },

  /** El mapa de colores que toca con la herramienta que llevas en la mano: agua, luz, coches o gente a pie. */
  elegirCapa() { const { P } = this, { activa: k, opcion: o } = this.h, C = this.vista.calles; this.sola = this.calor || (k !== 'calle' ? false : ['mejorar', 'semaforo', 'rotonda', 'paso1', 'paso-1'].includes(o) ? 'coches' : o === 'peatonal' ? 'pie' : false); if (['agua', 'luz'].includes(k)) C.verRed(P, k); else if (CLASES[this.sola]) C.verLlegada(P, this.sola); else C.verCalor(P.red, this.sola); },

  hecho(que, v) {
    const { P } = this, t = P.tutorial; if (this.h.foto) { this.pila.push(this.h.foto); if (this.pila.length > 12) this.pila.shift(); this.h.foto = null; this.volver(); }
    if (que !== 'zona') this.vista.avisar(P);
    if (['agua', 'luz'].includes(this.h.activa)) this.vista.calles.verRed(P, this.h.activa);
    if ((t <= 1 && que === 'calle' && v > 0) || (t === 2 && que === 'servicio' && SERVICIOS[v].luz) || (t === 3 && que === 'zona' && v === 1) || (t === 4 && que === 'vel' && this.vel) || (t === 5 && que === 'mirar') || (t === 6 && que === 'avance')) { P.tutorial = t < 1 ? 2 : t + 1; this.guia(); this.secciones(); }
    if (P.tutorial < PASOS.length && P.tutorial !== t + 1) this.guia();
    if (que === 'calle' || que === 'derribar' || que === 'mejorar') { this.vista.actualizar(P); this.h.zonas(); this.elegirCapa(); this.herramientas(); }
    if (que === 'bus') { this.vista.calles.verLineas(P, true); this.vista.coches.buses(P); }
    this.barra();
  },

  abrir(k) { if (k === 'periodico') { this.portada = 'hoy'; $('radio').hidden = true; suena('toque'); return this.cartel(); } if (!this.P.abierto(k)) return; this.panel = this.panel === k ? null : k; if (k === 'avance') this.hecho('avance'); suena('toque'); this.nuevas.delete(k); if (!this.P.abierto(this.pestana)) this.pestana = 'gobierno'; if (k === 'politica') for (const n of ['proyectos', 'fiestas']) if (this.nuevas.delete(n)) this.pestana = n; if (k === 'politica' && !this.sel) this.sel = Object.keys(PROYECTOS).find((i) => !this.P.pega(i)) ?? 'plansur'; if (this.panel && innerWidth < 900) $('ficha').hidden = true; this.paneles(); this.secciones(); this.vista.calles.verLineas(this.P, this.panel === 'trafico' || this.h.activa === 'bus'); },

  poner(P) {
    this.P = P; this.pila = []; this.volver(); this.tablon = null; this.dichos.clear(); this.cual = null; this.panel = null; this.nuevas.clear(); this.nota = null; this.pestana = 'gobierno'; this.ultimoCartel = this.ultimoAviso = null; this.calor = false; this.portada = this.oido = this.leido = this.pagado = undefined; this.finRecado = 0; $('recado').dataset.h = ''; $('radio').hidden = true; this.vista.calles.verCalor(P.red, false);
    this.vista.coches.vivos = [];
    this.vista.actualizar(P, true); this.vista.avisar(P); this.pendientes = []; this.elegir('mirar'); this.todo();
  },

  todo() { this.barra(); this.secciones(); this.avisos(); this.recado(); this.deberes(); this.guia(); this.paneles(); this.cartel(); },

  semana() {
    if (this.P.suceso || !this.P.avanzarPoco()) return; // cada fotograma, un trozo de la semana
    const { P } = this;
    if (P.semana % 4 === 0) { this.presentar(); this.vista.avisar(P); if (['agua', 'luz'].includes(this.h.activa)) { this.vista.calles.verRed(P, this.h.activa); this.herramientas(); } }
    G.toca(); this.volver(); this.barra(); globos.refresca(); this.avisos(); this.recado(); this.deberes(); if (P.semana % 4 === 0) this.radio();
    if (P.semana % 4 === 0) {
      this.secciones();
      if (this.panel && !['partida', 'historia'].includes(this.panel) && !document.activeElement?.matches?.('input[type=range]')) this.paneles();
    }
    if (this.sola && P.semana % 2 === 0) this.elegirCapa();
    if (this.h.activa === 'zona' && P.semana % 4 === 0) this.h.zonas();
    this.cartel();
  },
};

const HITOS = {
  mercado: (P) => (P.hechos.includes('mercado') ? ['Mercado Central', 'De los arquitectos Alejandro Soler March y Francisco Guardia Vial. En la historia real se inauguró en 1928.'] : ['Un solar enorme', P.enCurso?.id === 'mercado' ? 'Aquí se está levantando el Mercado Central.' : 'Aquí cabría un gran mercado. Se puede construir desde Política, en Proyectos.']),
  fabrica: (P) => ['La sedera de Patraix', `Da trabajo a 110 personas. Ahora trabajan ${num(P.sedera)}. ${P.sedera < 60 ? 'Le faltan obreros: necesita casas cerca. ' : ''}Patraix tuvo en el siglo XIX una importante fábrica de seda, pionera en usar vapor. Su forma y su sitio en el juego son aproximados.`],
  iglesia: () => ['Iglesia de Patraix', 'El pueblo de Patraix creció alrededor de su plaza. La forma en el juego es aproximada.'],
};

// ---- guardar ----
// Dónde y cada cuánto: src/guardado. Una ciudad recién empezada y sin tocar no se guarda.
const resumen = (P) => ({ fecha: P.fecha(), pob: P.pob, s: P.semana });
const G = new Guardado({ ciudad: 'valencia', clave: CLAVE, saca: () => { const t = juego.P.guardar(); return t === juego.vacia ? null : { texto: t, r: resumen(juego.P) }; }, resume: (t) => resumen(Partida.cargar(juego.mapa, t)), al: (que, d) => {
  if (que === 'mejor') G.muestra(d, abrir).then((ok) => { if (ok && !juego.corre) { juego.muestra = false; juego.menu(); } }).catch(() => {});
  else if (que === 'otra' || que === 'choque') { if (juego.corre && !juego.capas.includes('duda')) { juego.capas.push('duda'); juego.ventana(); } }
  else if (que === 'mal') juego.avisos();
  else if (que === 'lista' && !juego.corre && juego.P && G.puesta && !juego.capas.length) $('menu').innerHTML = menus.principal(G.puesta.ficha.r, G.todas().length);
  if (que === 'estado' && juego.panel === 'partida') { const e = $('donde-guarda'); if (e) e.textContent = frase(G); }
} });
const SIN = 'Este navegador no deja guardar. En Partida puedes copiar el código para no perderla.';

function fichaMuro(P, l) {
  const e = P.red.muralla[l.i], boton = (que, t, s) => { const no = P.pegaMuro(l.i, que); return `<button data-a="muro" data-v="${que}" data-k="${l.i}" ${no ? 'disabled' : ''}><b>${t}</b><small>${pts(PRECIO_MURO[que])} · ${no || s}</small></button>`; };
  return `<h3>Muralla: ${esc(l.nombre)}</h3><p>${e ? 'Rehabilitada. Los vecinos pasean por aquí y el barrio vale más.' : 'Medio caída desde hace un siglo. Así como está, estropea un poco el barrio.'}</p>
    <div class="muro">${e ? '' : boton('rehabilitar', 'Rehabilitar', 'sube el valor del barrio y da sociedad')}${boton('derribar', 'Derribar', 'deja sitio para calles y casas')}</div>`;
}

function cartelFuturo(P, id) {
  const p = PASOS_FUTURO[id], v = P.futuro.voto, bot = '<div><button data-a="seguir">Seguir</button></div></article>', cab = '<article class="suceso"><small class="inventado">Futuro inventado</small>';
  if (id === 'no') return `${cab}<h2>Gana quedarse</h2><p>Un ${num(100 - v, 1)} % vota que no. La plaza se vacía despacio. Durante unos años nadie querrá oír hablar del tema.</p>${bot}`;
  if (id === 'consulta') return `${cab}<h2>Gana irse</h2><p>Un ${num(v, 1)} % vota que sí. Media ciudad toca el claxon y la otra media baja las persianas. Ahora hay que decidir cómo: pactando, que lleva años, o por las bravas.</p>${bot}`;
  return `${cab}<h2>${p.nombre}</h2><p>${p.texto}</p>${p.fin.estado ? `<p><b>Desde hoy: ${ESTADOS[p.fin.estado].nombre}.</b> ${ESTADOS[p.fin.estado].texto}</p>` : ''}${bot}`;
}

/** Después de una orden de un panel: avisa si no se ha podido y repinta. */
function orden(mal, sonido) { if (mal) juego.avisa(mal); else suena(sonido); juego.barra(); juego.avisos(); juego.paneles(); }

const ACCIONES = {
  muro: (v, d) => { const mal = juego.P.muro(+d.k, v); if (mal) return juego.avisa(mal); suena(v === 'derribar' ? 'derribar' : 'obra'); $('ficha').hidden = true; juego.hecho('mejorar'); juego.barra(); },
  vel: (v) => { juego.vel = +v; juego.hecho('vel'); },
  herramienta: (v) => { // tocar otra vez la misma herramienta recoge o abre su menú
    if (v === juego.h.activa && juego.plegado) return ACCIONES.desplegar();
    if (v === juego.h.activa && CATALOGO[v].op && v !== 'bus') return juego.plegar();
    juego.plegado = false; juego.elegir(v);
  },
  confirma: () => { juego.h.confirmar(); juego.barra(); }, fuera: () => { const { h } = juego; if (h.inicio || h.pend?.l) h.cancelar(); else juego.elegir('mirar'); },
  desplegar: () => { juego.plegado = false; juego.herramientas(); },
  sonido: () => { alternar(); juego.barra(); },
  eco: (v) => { juego.pestanaEco = v; if (juego.panel === 'economia') juego.paneles(); else juego.abrir('economia'); },
  capitulo: (v) => {
    const c = CAPITULOS.find((x) => x.id === v), [que, a] = c.ir; juego.P.novedad = null; juego.cartel(); juego.todo();
    if (que === 'eco') { juego.pestanaEco = a; if (juego.panel !== 'economia') juego.abrir('economia'); else juego.paneles(); } else if (que === 'proyecto') { juego.pestana = 'proyectos'; juego.sel = a; if (juego.panel !== 'politica') juego.abrir('politica'); juego.paneles(); } else if (que === 'mundo' || que === 'ciencia') { if (juego.panel !== que) juego.abrir(que); } else ACCIONES.irA(que, a);
  },
  /** Lleva a donde se arregla algo: una pestaña, un menú o una herramienta. */
  ir: (v) => {
    if (juego.cual === 'demanda') { juego.cual = null; juego.avisos(); }
    if (['grupos', 'rumbo', 'normas', 'proyectos', 'fiestas', 'gobierno', 'ayudas'].includes(v)) { if (!juego.P.abierto(v === 'gobierno' ? 'politica' : v === 'ayudas' ? 'normas' : v)) return juego.avisa('Eso todavía no está abierto'); juego.nuevas.delete('proyectos'); juego.nuevas.delete('fiestas'); if (juego.panel !== 'politica') juego.abrir('politica'); juego.pestana = v; return juego.paneles(); }
    if (['cuentas', 'impuestos', 'comercio', 'comarcas', 'vida', 'plan', 'puerto', 'rutas'].includes(v)) { juego.pestanaEco = v; if (juego.panel !== 'economia') juego.abrir('economia'); return juego.paneles(); }
    if (v === 'urgencias') { if (juego.panel !== 'trafico') juego.abrir('trafico'); $('urgencias')?.scrollIntoView(); return; }
    if (v.startsWith('falta-')) return ACCIONES.falta(v.slice(6));
    if (v === 'avance' || v === 'trafico') { if (juego.panel !== v) juego.abrir(v); return; }
    if (v === 'vecinos' || (v === 'mundo' && juego.P.abierto(v))) { if (juego.panel !== v) juego.abrir(v); return; }
    if (v === 'mejoras') return ACCIONES.irA('mejoras');
    if (!juego.P.abierto(v)) return juego.avisa('Eso todavía no está abierto');
    juego.panel = null; juego.paneles(); juego.secciones(); juego.plegado = false; juego.elegir(v);
  },
  rama: (v) => { $('panel').querySelector('.scroll')?.scrollTo({ left: +v, behavior: 'smooth' }); },
  deberes: () => { juego.sinDeberes = !(juego.sinDeberes ?? innerWidth < 900); suena('toque'); juego.deberes(); },
  pantalla: async () => {
    if (!(await cambiaPantalla())) { juego.capas.push('pantalla'); juego.ventana(); } // hay visores que no dan permiso
  },
  esconder: () => { document.body.classList.toggle('limpio'); if (document.body.classList.contains('limpio')) { juego.panel = null; juego.paneles(); juego.secciones(); } },
  irA: (que, a) => {
    if (que === 'orden' || que === 'distritos' || que === 'futuro' || que === 'rumbo' || que === 'grupos') { juego.pestana = que; if (juego.panel !== 'politica') juego.abrir('politica'); juego.pestana = que; return juego.paneles(); }
    juego.panel = null; juego.paneles(); juego.secciones(); juego.plegado = false;
    if (que === 'mejoras') { const p = mejorable(juego.P); if (p) { juego.elegir('mirar'); juego.vista.irA(p.x, p.y, 170, 0.9); juego.mirar(p, null, p); } return; }
    if (que === 'trafico') return juego.abrir('trafico');
    if (que === 'zona6') { juego.h.norma = { z: 6, d: 2, e: 1 }; juego.elegir('zona'); } else if (que === 'rio') { juego.elegir('rio'); if (juego.P.rio.prot === null) juego.estudiar(); } else if (que === 'bici') { juego.elegir('calle', 'bici'); juego.plegar(); } else if (que === 'transporte') juego.elegir('bus', a); else if (que === 'luz') { const L = juego.P.red.mapa.linea ?? [-4830, -760]; juego.elegir('luz', 'enlace'); juego.vista.irA(L[0] + 900, L[1], 2600); }
  },
  libre: () => { juego.P.libre = !juego.P.libre; juego.nuevas.clear(); juego.todo(); juego.herramientas(); juego.ventana(); },
  complejidad: (v) => { juego.P.ponComplejidad(+v); juego.nuevas.clear(); juego.todo(); juego.herramientas(); juego.ventana(); },
  orden: (v, d) => orden(cambiarOrden(juego.P, d.k, +v), 'campana'),
  paso2027: (v) => orden(darPaso(juego.P, v), 'campana'),
  verDistrito: (v) => { juego.selDistrito = +v; juego.paneles(); },
  nuevoDistrito: () => { const D = nuevoDistrito(juego.P); if (!D) return; juego.selDistrito = D.id; ACCIONES.pintarDistrito(D.id); },
  pintarDistrito: (v) => { juego.panel = null; juego.paneles(); juego.secciones(); juego.plegado = false; juego.elegir('distrito', `n${v}`); juego.avisa('Arrastra por el mapa para pintar el distrito. Después, toca Normas.', 5000); },
  borrarDistrito: (v) => { borrarDistrito(juego.P, +v); repartirNormas(juego.P); juego.paneles(); juego.h.zonas(); },
  normaDistrito: (v, d) => { const D = juego.P.distritos.find((x) => x.id === +d.d); D.n[d.k] = +v; repartirNormas(juego.P); suena('campana'); juego.barra(); juego.paneles(); },
  moneda: (v) => { ponMoneda(v); juego.herramientas(); juego.todo(); juego.ventana(); },
  comarca: (v) => orden(C.invertir(juego.P, v), 'obra'),
  linea: (v, d) => orden(C.linea(juego.P, v, +d.k), +d.k > 0 ? 'campana' : 'toque'),
  playa: () => orden(C.playa(juego.P), 'obra'),
  etapaPuerto: () => { const e = PU.siguienteEtapa(juego.P), mal = PU.hacerEtapa(juego.P); orden(mal, 'obra'); if (!mal) { juego.vista.transportes.estado(juego.P); if (e.id === 'puerta') ACCIONES.verSitio(PU.PUERTA.join()); } },
  caminoPuerto: (v) => { const mal = PU.ensancharCamino(juego.P, v || 'puerto'); if (!mal) juego.vista.actualizar(juego.P, true); orden(mal, 'obra'); },
  verSitio: (v) => { const [x, y] = v.split(',').map(Number); if (innerWidth < 900) { juego.panel = null; juego.paneles(); } juego.vista.irA(x, y, 260, 0.9); },
  verPuerto: () => { if (innerWidth < 900) { juego.panel = null; juego.paneles(); } const h = PU.puertoDe(juego.P).hechas; juego.vista.irA(...(h.includes('levante') ? [4200, -2100, 2900] : h.includes('sur') ? [3750, -1500, 1900] : [3420, -830, 900]), 0.75); },
  tratado: (v) => orden(C.tratado(juego.P, v), 'campana'),
  reservar: (v) => orden(C.reservar(juego.P, v), 'toque'),
  verRuta: (v) => { juego.selRuta = juego.selRuta === v ? null : v; juego.paneles(); },
  abrirRuta: (v, d) => orden(abrirRuta(juego.P, v, d.k), 'campana'),
  comprarLago: () => { const r = orden(comprarLago(juego.P), 'campana'); juego.todo(); return r; },
  lagoObra: (v) => orden(empezarObra(juego.P, v), 'campana'), lagoBarca: (v) => orden(ponerBarca(juego.P, +v), 'toque'), lagoAjuste: (v, d) => orden(cambiarLago(juego.P, d.k, d.k === 'compuertas' ? v : +v), 'toque'),
  romperPlan: () => { const r = orden(romper(juego.P), 'toque'); juego.todo(); return r; }, firmar: (v, d) => { const r = orden(firmar(juego.P, v, +d.k), 'campana'); juego.todo(); return r; },
  grande: (v, d) => { const r = orden(empezarGrande(juego.P, v, d.k), 'campana'); juego.todo(); return r; }, pararGrande: (v) => { const r = orden(pararGrande(juego.P, v), 'toque'); juego.todo(); return r; }, cinta: (v) => { const r = orden(cortarCinta(juego.P, v), 'campana'); juego.todo(); return r; },
  reservaCarbon: () => { const C = juego.P.carbon; C.reserva = RESERVAS[(RESERVAS.indexOf(C.reserva) + 1) % RESERVAS.length]; juego.herramientas(); },
  otraCiudad: (v) => { location.href = v === 'bilbao' ? 'bilbao.html' : 'berlin.html'; },
  irGrande: (v) => { const l = sitioDe(juego.P.red.mapa, v), q = l[l.length >> 1]; juego.panel = null; juego.paneles(); juego.secciones(); juego.vista.irA(q.x, q.y, 420 + l.length * 90); },
  irLago: () => { juego.panel = null; juego.paneles(); juego.secciones(); juego.vista.irA(3700, -14200, 2600); },
  cerrarRuta: (v) => orden(cerrarRuta(juego.P, v), 'toque'),
  tratoExpats: (v) => orden(tratoExpats(juego.P, +v), 'campana'),
  empresa: (v) => orden(traerEmpresa(juego.P, v), 'campana'),
  verTecnica: (v) => { juego.selC = v; juego.paneles(); if (innerWidth < 700) $('panel').querySelector('.tecnica')?.scrollIntoView({ block: 'nearest' }); },
  investigar: (v) => orden(juego.P.investigar(v), 'obra'),
  sueldoCiencia: (v) => { juego.P.ciencia.sueldo = +v; suena('toque'); juego.paneles(); juego.barra(); },
  plan: (k) => { if (juego.P.plan(k)) suena('obra'); juego.barra(); juego.paneles(); },
  verbena: () => { if (juego.P.verbena()) suena('petardos'); juego.barra(); juego.paneles(); },
  apoyar: (v) => { juego.P.apoyar(juego.P.apoyo === v ? null : v); juego.barra(); juego.paneles(); },
  deprisa: () => { juego.deprisa = !juego.deprisa; },
  opcion: (v) => {
    if (v === 'estudio') return juego.estudiar(); if (v === 'gira') return juego.h.gira();
    const { h } = juego;
    suena('toque');
    if (/^n-?\d$/.test(v) && h.activa === 'calle') { h.nivel = +v.slice(1); if (h.nivel && h.forma === 'manzanas') h.forma = 'recta'; if (h.inicio) h.cancelar(); if (typeof h.opcion !== 'number' || (h.nivel && !h.opcion)) h.opcion = 1; return juego.plegar(); }
    if (/^r-/.test(v)) { h.rot.e = +v.slice(2) || undefined; return juego.herramientas(); } if (/^c-/.test(v)) { h.rot.k = v.slice(2); return juego.plegar(); }
    if (v.startsWith('f-')) { h.forma = v.slice(2); if (h.inicio) h.cancelar(); if (typeof h.opcion !== 'number') h.opcion = 1; return juego.plegar(); }
    if (v.startsWith('t-')) { h.tema = v.slice(2); return juego.herramientas(); }
    if (v === 'justo') { juego.P.justo = !juego.P.justo; return juego.herramientas(); }
    if (v === 'comprar') return juego.plegar();
    const m = /^([zde])(\d)$/.exec(v);
    if (m) { h.norma[m[1]] = +m[2]; juego.elegir('zona'); const { z } = h.norma; if (m[1] === 'e' || z === 0 || z === 4 || (m[1] === 'd' && z > 1)) juego.plegar(); return; } // con la última elección ya no queda nada que decidir
    if (v === 'normas') { juego.selDistrito = +String(h.opcion).slice(1) || juego.selDistrito; return ACCIONES.irA('distritos'); }
    if (v === 'fin') { juego.h.cerrarLinea(); juego.elegir('mirar'); return juego.avisa('Línea lista. Cambia sus autobuses en Tráfico.'); } juego.elegir(juego.h.activa, /^\d$/.test(v) ? +v : v); juego.plegar(); },
  panel: (v) => juego.abrir(v),
  cerrar: () => { juego.panel = null; juego.paneles(); juego.secciones(); },
  mejorar: (v) => juego.obra(v, mejorar), modernizar: (v) => juego.obra(v, modernizar), modernizarTodo: (v) => juego.obra(v, modernizarTodo),
  cerrarFicha: () => { $('ficha').hidden = true; },
  paso: () => { juego.P.tutorial++; juego.guia(); juego.barra(); juego.secciones(); juego.avisos(); }, saltar: () => { juego.P.tutorial = PASOS.length; juego.guia(); juego.herramientas(); juego.todo(); },
  prestamo: (v) => { juego.P.prestamo(+v); juego.todo(); },
  ver: (v) => { juego.sel = v; juego.paneles(); $(`no-${v}`)?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); if (innerWidth < 700) $('panel').querySelector('.proyecto')?.scrollIntoView({ block: 'nearest' }); },
  pestana: (v) => { juego.pestana = v; juego.paneles(); $('panel').querySelector('.cuerpo').scrollTop = 0; },
  pestanaEco: (v) => { juego.pestanaEco = v; juego.paneles(); $('panel').querySelector('.cuerpo').scrollTop = 0; },
  verFiesta: (v) => { juego.selFiesta = v; juego.paneles(); if (innerWidth < 700) $('panel').querySelector('.proyecto')?.scrollIntoView({ block: 'nearest' }); },
  fiesta: (v) => { if (juego.P.fiesta(v)) juego.vista.monumentos.estado(juego.P); juego.barra(); juego.avisos(); juego.paneles(); },
  nombrar: (v, d) => { const { P } = juego; if (P.atadas()) juego.avisa(P.atadas()); else if (!P.nombrar(d.k, P.gabinete[d.k] === v ? null : v)) juego.avisa('Te faltan puntos de política'); else juego.hecho('ministro'); juego.barra(); juego.avisos(); juego.paneles(); },
  verLey: (v, d) => { const ya = juego.selLey?.k === d.k && juego.selLey.n === +v, ve = juego.pestana !== 'normas'; juego.selLey = ya && !ve ? null : { k: d.k, n: +v }; suena('toque'); if (LEYES[d.k].ayuda) { juego.pestana = 'ayudas'; return juego.paneles(); } juego.pestana = 'normas'; juego.paneles(); if (juego.selLey) $(`le-${d.k}${v}`)?.closest('section').scrollIntoView({ block: ve ? 'start' : 'nearest' }); },
  proponer: (v, d) => { if (proponer(juego.P, d.k, +v)) { suena('campana'); juego.selLey = null; } juego.barra(); juego.paneles(); $('panel').querySelector('.cuerpo').scrollTop = 0; },
  gesto: (v, d) => { if (gesto(juego.P, d.k, v)) suena('toque'); juego.barra(); juego.paneles(); }, retirarNorma: () => { retirar(juego.P); juego.barra(); juego.paneles(); }, recibir: () => { if (recibir(juego.P)) suena('toque'); juego.barra(); juego.avisos(); juego.paneles(); },
  ley: (v, d) => { if (juego.P.atadas()) juego.avisa(juego.P.atadas()); if (juego.P.ley(d.k, +v)) juego.selLey = null; juego.barra(); juego.paneles(); },
  viajar: (v) => { juego.P.viajar(v); juego.barra(); juego.paneles(); },
  intro: (v) => { const n = $('nombre')?.value.trim(); if (n) juego.P.nombre = n; juego.intro = v === 'saltar' || juego.intro >= 2 ? null : juego.intro + 1; juego.cartel(); },
  girar: () => juego.h.gira(),
  /** Elegir dónde va el aeropuerto, la estación o un aparcamiento: se empieza por un sitio que vale. */
  colocar: (v, d) => {
    const { P, h } = juego, [cx, cy] = v === 'parking' ? puertaDe(d?.k ?? 'trengrau', P.sitios[d?.k ?? 'trengrau']) : v === 'aeropuerto' ? [AEROPUERTO.x, AEROPUERTO.y] : [-820, 40]; juego.panel = null; juego.paneles(); $('ficha').hidden = true;
    juego.plegado = true; juego.elegir('sitio', v); juego.plegado = true; juego.herramientas(); const e = buscarSitio(P, v, cx, cy, v === 'aeropuerto' ? AEROPUERTO.r : 1.57); if (e && v !== 'parking') h.giros[v] = e.s.r; const m = e ? e.s : { x: cx, y: cy }; juego.vista.irA(m.x, m.y, v === 'aeropuerto' ? 2300 : v === 'parking' ? 420 : 620, 0.75);
    if (juego.dedo || innerWidth < 900) h.aguarda({ x: m.x, y: m.y }); else h.mira({ x: m.x, y: m.y }, innerWidth / 2, innerHeight / 2);
  },
  empezar: (v) => { if (SITIOS[v] && !juego.P.pega(v)) return ACCIONES.colocar(v); if (juego.P.empezar(v)) juego.hecho('proyecto'); juego.paneles(); },
  pactarCon: (v) => { if (pactarCon(juego.P, v)) suena('toque'); juego.barra(); juego.paneles(); },
  romperPacto: () => { romperPacto(juego.P); juego.barra(); juego.paneles(); },
  ordenanza: (v) => { if (juego.P.atadas()) juego.avisa(juego.P.atadas()); juego.P.ordenanza(v); juego.barra(); juego.paneles(); },
  responder: (v) => { juego.pila = []; juego.P.responder(+v); juego.vista.actualizar(juego.P); juego.todo(); },
  seguir: () => { juego.P.novedad = null; juego.cartel(); },
  verPortada: (v) => { juego.portada = +v; juego.cartel(); suena('toque'); },
  cerrarPortada: () => { juego.portada = undefined; juego.cartel(); },
  irFamilia: (v) => { const f = juego.P.gente.familias.find((x) => x.id === v), p = juego.P.red.parcelas.get(f?.p); if (!p) return; juego.vista.irA(p.x, p.y, 150, 0.95); ACCIONES.cerrar(); },
  irCadena: (v) => { const p = juego.P.red.parcelas.get(juego.P.magnates[v]?.l[0]); if (p) { juego.vista.irA(p.x, p.y, 120, 0.9); if (innerWidth < 900) ACCIONES.cerrar(); } },
  deshacer: () => juego.deshace(),
  aviso: (v) => { suena('toque'); clearTimeout(juego.relojCual); juego.cual = juego.cual === v ? null : v; juego.avisos(); },
  callaAviso: (v) => { const a = juego.lista.find((x) => x.id === v); if (a) juego.tablon.calla(juego.P, a); juego.cual = null; juego.avisos(); G.toca(); },
  arregla: (v) => {
    const a = juego.lista.find((x) => x.id === v); juego.cual = null; juego.avisos(); if (!a) return;
    if (a.ir === 'atasco') return ACCIONES.peor(); if (a.ir === 'promesa') return ACCIONES.ir(pendientes(juego.P).find((d) => `promesa-${d.id.slice(2)}` === a.id)?.ir ?? 'vida');
    if (a.ir === 'sitio') { const p = juego.P.red.parcelas.get(a.en); if (p) { ACCIONES.ir(a.id); juego.vista.irA(p.x, p.y, 320, 0.85); } return; }
    ACCIONES.ir(a.ir);
  },
  irRecado: () => { const a = juego.P.recados.act; if (a) juego.vista.irA(a.x, a.y, 190, 0.95); }, dejarRecado: () => { dejarRecado(juego.P); juego.recado(); }, pliegaRecado: () => $('recado').classList.toggle('corto'),
  irRadio: () => { const r = juego.P.gente.radio[0]; $('radio').hidden = true; if (r?.x !== undefined) juego.vista.irA(r.x, r.y, 190, 0.95); else if (juego.panel !== 'vecinos') juego.abrir('vecinos'); },
  graficos: (v) => { juego.vista.calidad.elegir(v); juego.ventana(); },
  ajuste: (v, d) => { if (d.k === 'volumen') subir(+v); else juego.vista.calidad.ajustar(d.k, +v); juego.ventana(); juego.barra(); },
  elige: (v, d) => { const c = juego.vista.calidad; if (d.k === 'talla') { ponTalla(v); return juego.ventana(); } if (d.k === 'completa') { prefiere(v === 'true'); return juego.ventana(); } if (d.k === 'luz') { c.luz = juego.vista.ambiente.modo = v; if (!juego.corre) juego.vista.ambiente.fija = v === 'ciclo' ? cicloDe(19.2) : null; } else c[d.k] = d.k === 'fps' ? +v : v === 'true'; c.guardar(); $('contador').hidden = !c.contador; juego.ventana(); },
  opcionesDe: (v) => { juego.pestanaOp = v; juego.ventana(); },
  ventana: (v) => { suena('toque'); juego.codigoAviso = ''; if (v === 'atras' && juego.capas.at(-1) === 'duda') return ACCIONES.decide('aqui'); if (v === 'atras') juego.capas.pop(); else juego.capas.push(v); juego.ventana(); },
  guardarPausa: async () => { juego.codigoAviso = (await G.guarda('mano')) ? 'Guardada.' : SIN; juego.ventana(); },
  salir: () => { G.deja(); juego.capas = []; juego.ventana(); juego.panel = null; juego.paneles(); juego.elegir('mirar'); juego.menu(); },
  decide: async (v) => { juego.capas = juego.capas.filter((c) => c !== 'duda'); juego.ventana(); try { await resuelve(G, v, abrir); } catch { juego.avisa('No se ha podido abrir. Sigues con la de aquí.'); } juego.cartel(); },
  ciudad: async (v) => { const f = G.todas().find((x) => x.k === v || x.id === v); if (!f) return; if (f.id === G.yo?.id) { juego.capas = []; juego.ventana(); return; } alJugar(); await abrirCopia(f); },
  volver: (v) => { const f = G.fichas.find((x) => x.k === v); if (f) abrirCopia(f); },
  mapita: () => { const m = $('mapita'); m.classList.toggle('plegado'); juego.mapita.P = null; ponIconoMapita(); },
  andada: () => { const t = juego.P.masAndada(), a = juego.P.red.nodos.get(t.a), b = juego.P.red.nodos.get(t.b); juego.vista.irA((a.x + b.x) / 2, (a.y + b.y) / 2, 160, 0.95); if (innerWidth < 700) ACCIONES.cerrar(); },
  calor: (v = 'coches') => { juego.calor = juego.calor === v ? false : v; juego.elegirCapa(); juego.paneles(); },
  levanta: (v) => { juego.calor = false; juego.panel = null; juego.paneles(); juego.secciones(); juego.plegado = false; juego.elegir('servicio', v); },
  /** Enseña a dónde no se llega a tiempo y va allí. */
  falta: (v) => { juego.calor = v; juego.elegirCapa(); const s = peorSitio(juego.P, v); if (s) juego.vista.irA(s.x, s.y, 700, 0.8); ACCIONES.cerrar(); juego.avisa(`${CLASES[v].nombre}: verde, a tiempo; rojo, tarde.`); },
  verCruce: (v) => { const n = juego.P.red.nodos.get(+v); if (!n) return; juego.vista.irA(n.x, n.y, 150, 0.8); if (innerWidth < 700) ACCIONES.cerrar(); },
  ponRotonda: (v) => { const n = juego.P.red.nodos.get(+v); if (!n || n.c === 2) return; juego.h.foto = { texto: juego.P.guardar(), semana: juego.P.semana, que: 'calle' }; const mal = juego.P.cruce(n, 2, {}); if (mal) { juego.h.foto = null; return juego.avisa(mal); } suena('obra'); juego.hecho('mejorar'); juego.vista.irA(n.x, n.y, 150, 0.8); juego.paneles(); },
  peor: () => { const t = juego.P.peorTramo(), a = juego.P.red.nodos.get(t.a), b = juego.P.red.nodos.get(t.b); juego.vista.irA((a.x + b.x) / 2, (a.y + b.y) / 2, 480, 0.75); if (!juego.calor) ACCIONES.calor(); if (innerWidth < 700) ACCIONES.cerrar(); },
  bus: (v, d) => { const l = juego.P.lineas[+d.l]; l.buses = Math.max(1, Math.min(12, l.buses + +v)); juego.vista.coches.buses(juego.P); juego.vista.transportes.estado(juego.P); juego.paneles(); },
  borrarLinea: (v, d) => { juego.P.lineas.splice(+d.l, 1); juego.vista.coches.buses(juego.P); juego.vista.transportes.estado(juego.P); juego.vista.calles.verLineas(juego.P, true); juego.paneles(); },
  guardar: async () => { juego.codigoAviso = (await G.guarda('mano')) ? `Guardada: ${juego.P.fecha()}.` : SIN; juego.paneles(); },
  copiar: async () => { const t = juego.P.guardar(); try { await navigator.clipboard.writeText(t); juego.codigoAviso = 'Código copiado.'; } catch { juego.codigoAviso = 'No se ha podido copiar solo: selecciona el código de abajo y cópialo.'; } juego.paneles(); if (!juego.codigoAviso.startsWith('Código')) { $('codigo').value = t; $('codigo').select(); } },
  pegar: () => abrirCodigo($('codigo').value.trim()),
  nueva: () => { const c = $('cartel'); juego.ultimoCartel = c.innerHTML = '<article class="suceso"><h2>¿Empezar de cero?</h2><p>Esta ciudad no se pierde: se queda en Mis ciudades.</p><div><button data-a="nuevaSi">Sí, nueva partida</button><button data-a="nuevaNo">No, seguir con esta</button></div></article>'; },
  nuevaSi: () => { empezar(Math.floor(Math.random() * 1e9)); ACCIONES.vel(0); juego.cartel(); },
  nuevaNo: () => { juego.ultimoCartel = null; juego.cartel(); },
  jugar: (v) => {
    suena('campana'); juego.capas = []; juego.ventana(); juego.vel = 1;
    alJugar(); if (v === 'nueva') { empezar(G.todas().length ? Math.floor(Math.random() * 1e9) : 57); ACCIONES.vel(0); } else if (v === 'seguir') G.continua(abrir).then((ok) => { if (!ok) juego.avisa('No se ha podido abrir la partida guardada.'); juego.cartel(); });
    juego.muestra = false; juego.vista.ambiente.fija = null; juego.vista.ambiente.hora = cicloDe(8); juego.barra();
    $('portada').style.opacity = 0; document.body.classList.remove('menu'); $('mapita').hidden = false; setTimeout(() => { if (juego.corre) $('portada').hidden = true; }, 600); juego.corre = true; juego.avisos(); juego.cartel();
    juego.vista.irA(juego.mapa.casco[0] + 30, juego.mapa.casco[1] - 70, innerWidth < 600 ? 760 : 620, 0.84); $('mapa').focus({ preventScroll: true });
  },
};

/** Pone en pantalla una partida guardada. Si no se puede, deja la que había y lanza el fallo. */
function abrir(texto) { const era = juego.P, P = Partida.cargar(juego.mapa, texto); juego.intro = null; try { juego.poner(P); } catch (e) { juego.poner(era); throw e; } juego.vel = 0; juego.barra(); return true; }
function empezar(semilla) { G.nueva(() => { juego.intro = 0; const P = Partida.nueva(juego.mapa, semilla); juego.vacia = P.guardar(); juego.poner(P); }); }
/** Otra ciudad, o una copia de antes: la de ahora se guarda primero. */
async function abrirCopia(f) {
  let ok = false; try { ok = await G.cambia(f, abrir); } catch { /* no está o no se llega */ }
  if (!ok) { juego.avisa('Esa copia no se puede abrir. No se ha cambiado nada.'); return; } if (juego.corre) { juego.capas = []; juego.ventana(); juego.panel = null; juego.todo(); } else ACCIONES.jugar('puesta');
}
function abrirCodigo(texto) {
  try { G.nueva(() => abrir(texto)); G.toca(); return true; } catch { juego.codigoAviso = 'Ese código no es de una partida válida. No se ha cambiado nada.'; if (juego.panel === 'partida') { const v = $('codigo')?.value; juego.paneles(); if (v) $('codigo').value = v; } return false; }
}

document.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) ACCIONES[b.dataset.a](b.dataset.v, b.dataset); });
$('demanda').addEventListener('click', () => { if (juego.P.tutorial >= PASOS.length) ACCIONES.aviso('demanda'); });
$('panel').addEventListener('input', (e) => { const k = e.target.dataset.imp; if (k) { juego.P.impuesto(k, +e.target.value); e.target.nextElementSibling.value = `${e.target.value} %`; } const a = e.target.dataset.arancel; if (a) { juego.P.comercio.aranceles[a] = +e.target.value; e.target.nextElementSibling.value = `${e.target.value} %`; } });
$('panel').addEventListener('change', (e) => { if (e.target.id === 'nombre-distrito') { const D = juego.P.distritos.find((d) => d.id === +e.target.dataset.d); if (D) D.nombre = e.target.value.trim() || D.nombre; juego.paneles(); juego.herramientas(); return; } if (e.target.dataset.imp || e.target.dataset.arancel) e.target.blur(); });
// los árboles de proyectos se arrastran con el ratón, como el mapa
let agarre = null;
$('panel').addEventListener('pointerdown', (e) => { const s = e.pointerType === 'mouse' && !e.button && e.target.closest('.scroll'); if (s) agarre = { s, x: e.clientX, y: e.clientY, l: s.scrollLeft, t: s.scrollTop, va: false }; });
addEventListener('pointermove', (e) => { if (!agarre) return; const dx = e.clientX - agarre.x, dy = e.clientY - agarre.y; if (!agarre.va && Math.hypot(dx, dy) < 6) return; agarre.va = true; agarre.s.classList.add('cogido'); agarre.s.scrollLeft = agarre.l - dx; agarre.s.scrollTop = agarre.t - dy; });
addEventListener('pointerup', () => { if (agarre?.va) { const s = agarre.s; s.classList.remove('cogido'); const calla = (e) => { e.stopPropagation(); e.preventDefault(); }; addEventListener('click', calla, true); setTimeout(() => removeEventListener('click', calla, true), 30); /* soltar no es pulsar */ } agarre = null; });
document.addEventListener('fullscreenchange', () => { juego.vista?.talla(); if (juego.P) juego.barra(); });
const teclas = new Set();
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !juego.capas.length && juego.portada !== undefined && document.querySelector('[data-a=cerrarPortada]')) { ACCIONES.cerrarPortada(); return; }
  if (e.key === 'Escape' && juego.capas.length) { ACCIONES.ventana('atras'); return; }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.target.matches?.('textarea, input') && juego.corre && !juego.capas.length && !juego.panel) { e.preventDefault(); juego.deshace(); return; }
  if (e.target.matches?.('textarea, input') || e.ctrlKey || e.metaKey || !juego.corre || juego.capas.length) return;
  const k = e.key.toLowerCase();
  if (juego.panel && k.startsWith('arrow')) { // con un menú abierto, las flechas cambian de pestaña
    const l = [...$('panel').querySelectorAll('.pestanas button')], i = l.findIndex((b) => b.getAttribute('aria-selected') === 'true'); if (l.length) { e.preventDefault(); const q = l[(i + (k === 'arrowdown' || k === 'arrowright' ? 1 : -1) + l.length) % l.length], id = q.id; q.click(); $(id)?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); return; }
  }
  if (k === 'r' && juego.h.activa === 'sitio') return juego.h.gira();
  if (k === 'f') { ACCIONES.pantalla(); return; } if (k === 'h' || (k === 'escape' && document.body.classList.contains('limpio'))) { ACCIONES.esconder(); return; }
  if (k === ' ' && !e.target.matches?.('button')) { e.preventDefault(); ACCIONES.vel(juego.vel ? 0 : juego.antes || 1); } else if ('0123'.includes(k)) ACCIONES.vel(+k);
  else if (k === 'escape') { if (juego.panel) ACCIONES.cerrar(); else if (juego.h.activa !== 'mirar' || juego.h.inicio) { if (juego.h.inicio) juego.h.cancelar(); else juego.elegir('mirar'); } else if (!$('ficha').hidden) $('ficha').hidden = true; else if (!$('cartel').innerHTML) ACCIONES.ventana('pausa'); } else teclas.add(k);
});
addEventListener('keyup', (e) => teclas.delete(e.key.toLowerCase()));
addEventListener('blur', () => teclas.clear());
rescatarClics();
addEventListener('resize', () => juego.vista?.talla());

/** Tamaño de los mandos. En automático se encogen un poco cuando la pantalla es baja, para dejar sitio al mapa. */
const TALLA = 'esto-talla', TALLAS_UI = { chico: 0.84, normal: 1, grande: 1.15 };
function talla() { try { const v = localStorage.getItem(TALLA); return TALLAS_UI[v] ? v : 'auto'; } catch { return 'auto'; } }
function ponTalla(v) { if (v) try { localStorage.setItem(TALLA, v); } catch { /* sin memoria */ } const t = talla(); document.documentElement.style.setProperty('--ui', innerWidth < 900 ? 1 : TALLAS_UI[t] ?? (innerHeight < 700 ? 0.84 : innerHeight < 820 ? 0.9 : 1)); }
ponTalla(); addEventListener('resize', () => ponTalla());

function ponIconoMapita() { $('mapita').lastElementChild.innerHTML = $('mapita').classList.contains('plegado') ? pintado('terreno') : icono('menos'); }

// ---- globos de ayuda al pasar el ratón ----
const globos = new Globos({ explica: (k) => juego.P && ficha(juego.P, k), palabras: PALABRAS }); animarGraficas();

const marcha = { x: 0, z: 0, g: 0 };
/** Teclas: arranca y frena en una décima, sin tirón y sin seguir sola. */
function moverCamara(dt) {
  const { camara, control } = juego.vista, si = (...l) => l.some((k) => teclas.has(k)) ? 1 : 0;
  const a = si('w', 'arrowup') - si('s', 'arrowdown'), b = si('d', 'arrowright') - si('a', 'arrowleft'), r = si('q') - si('e'), n = Math.hypot(a, b) || 1, f = 1 - Math.exp(-dt * (a || b || r ? 14 : 26));
  marcha.x += (a / n - marcha.x) * f; marcha.z += (b / n - marcha.z) * f; marcha.g += (r - marcha.g) * f;
  if (Math.abs(marcha.x) + Math.abs(marcha.z) + Math.abs(marcha.g) < 0.004) { marcha.x = marcha.z = marcha.g = 0; return; }
  const t = control.target, dx = t.x - camara.position.x, dz = t.z - camara.position.z, l = Math.hypot(dx, dz) || 1, v = juego.vista.distancia() * 0.9 * dt;
  const x = ((dx * marcha.x - dz * marcha.z) / l) * v, z = ((dz * marcha.x + dx * marcha.z) / l) * v;
  t.x += x; t.z += z; camara.position.x += x; camara.position.z += z;
  const g = marcha.g * dt * 1.4; if (g) { const c = Math.cos(g), s = Math.sin(g), ox = camara.position.x - t.x, oz = camara.position.z - t.z; camara.position.x = t.x + ox * c - oz * s; camara.position.z = t.z + ox * s + oz * c; }
}

let antes = 0, acumulado = 0;
/** Si algo falla en un fotograma, se avisa una vez y el juego sigue: nunca se queda congelado. */
function bucle(ahora) {
  if (!juego.prueba) requestAnimationFrame(bucle);
  try { fotograma(ahora); } catch (e) {
    console.error(e);
    if (!juego.fallos.has(e.message)) { juego.fallos.add(e.message); juego.avisa(`Algo ha fallado, pero la partida sigue. Mándale una captura a Claude: ${e.message}`); }
  }
}

function fotograma(ahora) {
  if (juego.vista.calidad.fps === 30 && !juego.prueba && ahora - antes < 30) return; // en ahorro se dibuja la mitad
  // con un menú abierto la ciudad está parada: basta con dibujarla de vez en cuando, y el equipo descansa
  const quieta = juego.corre && !juego.prueba && !teclas.size && juego.vista.control.state === -1 && !juego.vista.dedos.d.size && !!(juego.panel || juego.capas.length);
  if (quieta && ahora - antes < 60) return; juego.vista.calidad.quieta = quieta;
  const dt = Math.min(0.25, (ahora - antes) / 1000); antes = ahora;
  const { P, vista } = juego;
  if (juego.vel) juego.antes = juego.vel;
  if (juego.corre && !juego.capas.length) juego.agua(dt);
  if (juego.corre && juego.vel && !P.crecida && !P.suceso && !P.novedad && !juego.panel && !juego.capas.length && !$('cartel').innerHTML) {
    acumulado += dt;
    if (acumulado >= RITMO[juego.vel] || P.trozo) { if (!P.trozo) acumulado = 0; juego.semana(); if (P.cambiadas.size || vista.hechos !== P.hechos.join()) vista.actualizar(P); }
  }
  if (juego.corre) moverCamara(dt);
  else { const { camara, control } = vista, t = control.target, g = dt * 0.022, c = Math.cos(g), q = Math.sin(g), x = camara.position.x - t.x, z = camara.position.z - t.z; camara.position.x = t.x + x * c - z * q; camara.position.z = t.z + x * q + z * c; } // en el menú la cámara da vueltas despacio
  juego.hora();
  if (juego.corre && !juego.panel) juego.mapita.pintar(P);
  if (!$('contador').hidden && (juego.cuadro = (juego.cuadro ?? 0) + 1) % 20 === 0) $('contador').textContent = `${Math.round(1000 / vista.calidad.media)} imágenes/s`;
  const sir = juego.vel > 0 && !juego.panel && (juego.pita = (juego.pita ?? 0) - dt) <= 0 && vista.coches.sirenas.oye(vista.control.target.x, -vista.control.target.z, vista.distancia()); if (sir) { juego.pita = 1.15; sirena(sir.k, sir.v, P.anyo()); }
  ambiente(dt, P, juego.vel > 0, { x: vista.control.target.x, y: -vista.control.target.z, d: vista.distancia(), hora: vista.ambiente.reloj });
  vista.pintar(P, dt, ahora / 1000, juego.vel > 0 || !juego.corre);
}

async function arrancar(guardado) {
  try {
    const [mapa, modelos] = await Promise.all([fetch('./datos/valencia.json').then((r) => { if (!r.ok) throw new Error('No se ha podido cargar el mapa'); return r.json(); }), cargarModelos()]);
    juego.mapa = mapa; $('carga').firstElementChild.style.width = '55%'; await new Promise((s) => setTimeout(s, 30));
    juego.P = Partida.nueva(mapa, 57);
    juego.vista = new Escena($('mapa'), mapa, modelos);
    juego.h = new Herramientas(juego.vista, juego);
    juego.prueba = new URLSearchParams(location.search).has('prueba');
    juego.poner(juego.P);
    juego.mapita = new Mapita($('mapita').querySelector('canvas'), juego.vista); ponIconoMapita(); $('contador').hidden = !juego.vista.calidad.contador; $('escudo').innerHTML = escudo();
    await G.abre(guardado?.partida); const sigue = await G.primera(abrir);
    if (!sigue) { juego.muestra = true; try { const t = await fetch('./datos/escaparate.json').then((r) => r.text()); juego.poner(Partida.cargar(mapa, t)); } catch { /* sin ciudad de muestra se ve la huerta vacía */ } }
    if (!sigue) juego.P.suceso = juego.P.novedad = null; juego.vel = 1; juego.todo(); juego.vista.irA(mapa.casco[0] + (innerWidth < 700 ? 0 : -110), mapa.casco[1] - 20, innerWidth < 700 ? 620 : 470, 1.12);
    $('carga').firstElementChild.style.width = '100%'; juego.menu();
    window.claude?.hot?.snapshot?.(() => (juego.corre ? { partida: G.entrega() } : {})); G.vigila(() => !juego.P.trozo || G.ahora() - G.mirado > 30e3); G.conecta();
    if (juego.prueba) window.juego = { juego, G, ACCIONES, bucle, Partida, barra, tierra: { pasada }, medidas: { TIPOS, VIAS, ANCHO_VIA, curva, pasosNivel }, todos: { logros: LOGROS.map((l) => l.id), capitulos: CAPITULOS.map((c) => c.id), decadas: DECADAS.map((d) => d.hasta), servicios: Object.keys(SERVICIOS), tecnicas: Object.keys(TECNICAS) } };
    if (guardado?.partida && sigue) ACCIONES.jugar('seguir');
    requestAnimationFrame((t) => { antes = t; bucle(t); });
  } catch (e) { console.error(e); $('estado').textContent = 'No se ha podido abrir el juego. Recarga la página; si sigue igual, prueba con otro navegador.'; }
}
const hot = window.claude?.hot;
if (hot?.ready) hot.ready(arrancar); else arrancar(hot?.data ?? {});
