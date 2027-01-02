// Menú principal, menú de pausa y ventana de opciones. Cada función devuelve HTML.
import { COMPLEJIDAD } from '../simulacion/avance.js';
import { escudo, pintado } from './arte.js';
import { FOTOS_CREDITO } from './creditos.js';
import { esc, icono, num } from './formato.js';
import { quiere } from './completa.js';
import { hace } from '../guardado/guardado.js';

const NIVEL = { auto: 'Automático', baja: 'Bajos', media: 'Medios', alta: 'Altos', ultra: 'Ultra', realista: 'Realista' };
const AJUSTES = [
  ['pixel', 'Nitidez', ['Mínima', 'Muy baja', 'Baja', 'Normal', 'Alta', 'Muy alta', 'Doble'], 'Lo que más pesa. «Doble» dibuja más fino que la pantalla y quita los bordes dentados: para tarjeta gráfica dedicada.'],
  ['sombras', 'Sombras', ['Sin sombras', 'Bajas', 'Medias', 'Altas', 'Muy altas', 'Máximas'], 'Lo definidas que salen.'],
  ['cine', 'Imagen de cine', ['No', 'Colores vivos', 'De película'], 'Relieve, reflejos, bruma y resplandor. Pide un ordenador con fuerza.'],
  ['rincones', 'Luz de los rincones', ['No', 'Sí'], 'Oscurece patios y balcones. Pesa bastante.'],
  ['plantas', 'Huerta con volumen', ['No', 'Cerca', 'Media', 'Lejos'], 'Naranjos y surcos alrededor de donde miras.'],
  ['alcance', 'Detalle a lo lejos', ['Muy bajo', 'Bajo', 'Medio', 'Alto', 'Muy alto', 'Máximo'], 'Hasta dónde se ven balcones, antenas y farolas.'],
  ['gente', 'Gente y coches aparcados', ['No', 'Pocos', 'Bastantes', 'Muchos', 'Multitud', 'Hora punta'], 'Cuánta gente anda por la calle. De cerca salen con todo el detalle.'],
];

export function principal(guardada, cuantas = 0) {
  const b = (a, v, t, s, c = '') => `<button data-a="${a}" data-v="${v}" class="${c}"><b>${t}</b>${s ? `<small>${s}</small>` : ''}</button>`;
  return `${escudo().replace('pinta', 'pinta marca')}<p class="sobre">La Zona Económica de Valencia</p><h1>Esto lo<br>arreglo yo</h1><p class="lema">Patraix, 1964. No hay casas, no hay ministros y te han puesto al mando a ti.</p>
  <nav>${guardada ? b('jugar', 'seguir', 'Continuar', `${guardada.fecha}, ${num(guardada.pob)} vecinos`, 'fuerte') : ''}${b('jugar', 'nueva', 'Nueva partida', guardada ? 'La de ahora se queda guardada' : 'Empieza de cero', guardada ? '' : 'fuerte')}${cuantas > 1 ? b('ventana', 'ciudades', 'Mis ciudades', `${cuantas} guardadas`) : ''}${b('ventana', 'opciones', 'Opciones')}${b('ventana', 'ayuda', 'Cómo se juega')}${b('ventana', 'creditos', 'Créditos')}<div class="ciudades">${b('otraCiudad', 'berlin', 'Berlín, 1945', 'Partida en dos')}${b('otraCiudad', 'bilbao', 'Bilbao, 1876', 'Falta construirla')}</div></nav>`;
}

const marco = (t, cuerpo, clase = '') => `<article class="ventana ${clase}" role="dialog" aria-modal="true" aria-label="${t}"><header>${pintado({ Opciones: 'engrane', 'Cómo se juega': 'libro', Créditos: 'historia' }[t] ?? 'telegrama')}<h2>${t}</h2><button data-a="ventana" data-v="atras" class="cerrar" aria-label="Cerrar">${icono('quitar')}</button></header>${cuerpo}</article>`;

export function pausa(P, aviso) {
  return marco('Pausa', `<div class="cuerpo lista"><p class="nota">${esc(P.nombre)} · ${P.fecha()} · ${num(P.pob)} vecinos</p>
  <button data-a="ventana" data-v="atras" class="fuerte">Seguir jugando</button><button data-a="guardarPausa">Guardar</button><button data-a="ventana" data-v="opciones">Opciones</button><button data-a="pantalla">Pantalla completa</button><button data-a="ventana" data-v="ayuda">Cómo se juega</button><button data-a="salir">Salir al menú principal</button><p class="nota" role="status">${aviso ?? ''}</p></div>`, 'estrecha');
}

const paso = (k, n, nombres, i, ayuda) => `<div class="ajuste"><span><b>${n}</b>${ayuda ? `<small>${ayuda}</small>` : ''}</span><span class="paso"><button data-a="ajuste" data-k="${k}" data-v="-1" ${i <= 0 ? 'disabled' : ''} aria-label="Bajar ${n.toLowerCase()}">${icono('menos')}</button><output>${nombres[i]}<i>${nombres.map((_, j) => `<u class="${j <= i ? 'si' : ''}"></u>`).join('')}</i></output><button data-a="ajuste" data-k="${k}" data-v="1" ${i >= nombres.length - 1 ? 'disabled' : ''} aria-label="Subir ${n.toLowerCase()}">${icono('mas')}</button></span></div>`;
const elige = (k, n, op, v, ayuda) => `<div class="ajuste"><span><b>${n}</b>${ayuda ? `<small>${ayuda}</small>` : ''}</span><span class="elige">${op.map(([x, t]) => `<button data-a="elige" data-k="${k}" data-v="${x}" aria-pressed="${String(x) === String(v)}">${t}</button>`).join('')}</span></div>`;

export function opciones(c, escalones, pestana, volumen, complejidad, talla = 'auto') {
  const i = (k) => { let m = 0; escalones[k].forEach((v, j) => { if (Math.abs(+v - +c.a[k]) < Math.abs(+escalones[k][m] - +c.a[k])) m = j; }); return m; }, P = { graficos: 'Gráficos', sonido: 'Sonido', controles: 'Controles', ...(complejidad === undefined ? {} : { juego: 'Juego' }) };
  const cuerpo = pestana === 'graficos' ? `
    <div class="niveles5">${Object.entries(NIVEL).map(([k, n]) => `<button data-a="graficos" data-v="${k}" aria-pressed="${c.elegida === k}">${n}</button>`).join('')}</div>
    <p class="nota">${c.elegida === 'auto' ? `Se adapta a tu equipo: ahora van en ${NIVEL[c.nivel]?.toLowerCase() ?? 'propios'}, a ${Math.round(c.pixel() / Math.min(devicePixelRatio, c.a.pixel) * 100)} % de nitidez.` : c.elegida === 'propia' ? 'Ajustes a tu medida.' : c.elegida === 'ultra' || c.elegida === 'realista' ? `${c.elegida === 'ultra' ? 'Dibuja más fino que la pantalla, con hierba, gente y detalle hasta el fondo.' : 'Como Ultra, con luz y color de película.'} ${c.integrada() ? '<b>Ojo: el navegador está usando la gráfica del procesador e irá a tirones.</b> Si tu portátil tiene tarjeta dedicada, en Windows abre Configuración, Pantalla, Gráficos, elige tu navegador y pon «Alto rendimiento». Luego reinícialo.' : 'Pide tarjeta gráfica dedicada.'}` : 'Puedes retocar cualquier ajuste suelto.'} <span id="ritmo"></span>${c.nombreTarjeta() ? `<br>Tarjeta gráfica en uso: ${esc(c.nombreTarjeta())}.` : ''}</p>
    ${AJUSTES.map(([k, n, l, a]) => paso(k, n, l, i(k), a)).join('')}
    ${elige('talla', 'Tamaño de los mandos', [['auto', 'Automático'], ['chico', 'Pequeño'], ['normal', 'Normal'], ['grande', 'Grande']], talla, 'Más pequeños dejan más sitio al mapa.')}
    ${elige('completa', 'Pantalla completa al jugar', [[true, 'Sí'], [false, 'No']], quiere(), 'Entra sola al pulsar Continuar o Nueva partida.')}
    ${elige('luz', 'Hora del día', [['ciclo', 'Va pasando'], ['dia', 'Día'], ['tarde', 'Tarde'], ['noche', 'Noche']], c.luz)}
    ${c.luz === 'ciclo' ? elige('dia', 'Un día dura', [['12', '12 minutos'], ['24', '24 minutos'], ['60', 'Una hora']], c.dia) : ''}
    ${elige('fps', 'Imágenes por segundo', [[60, 'Fluido'], [30, 'Ahorro']], c.fps, 'En ahorro calienta menos y dura más la batería.')}
    ${elige('contador', 'Enseñar el contador', [[true, 'Sí'], [false, 'No']], c.contador)}`
    : pestana === 'sonido' ? `${paso('volumen', 'Volumen', ['Apagado', 'Muy bajo', 'Bajo', 'Medio', 'Alto', 'Máximo'], volumen, 'Cambia con lo que miras: las calles de casas son tranquilas y las fábricas se oyen.')}` : pestana === 'juego' ? `<h3>Complejidad de la economía</h3><p class="nota">Se puede cambiar cuando quieras, sin empezar de nuevo.</p><div class="lista-elige">${COMPLEJIDAD.map(([n, x], i) => `<button id="oc-${i}" data-a="complejidad" data-v="${i}" aria-pressed="${complejidad === i}"><b>${n}</b><small>${x}</small></button>`).join('')}</div>` : CONTROLES;
  return marco('Opciones', `<div class="pestanas" role="tablist">${Object.entries(P).map(([k, n]) => `<button role="tab" data-a="opcionesDe" data-v="${k}" aria-selected="${k === pestana}">${n}</button>`).join('')}</div><div class="cuerpo">${cuerpo}</div>`);
}

const t = (...l) => l.map((x) => `<kbd>${x}</kbd>`).join(' ');
const CONTROLES = `<div class="controles"><h3>Ratón y teclado</h3><dl><dt>Mover el mapa</dt><dd>Arrastrar, ${t('W', 'A', 'S', 'D')}</dd><dt>Acercar y alejar</dt><dd>Rueda</dd><dt>Girar</dt><dd>Botón derecho, ${t('Q', 'E')}</dd><dt>Parar el tiempo</dt><dd>${t('Espacio')}</dd><dt>Velocidad</dt><dd>${t('1', '2', '3')}</dd><dt>Pantalla completa</dt><dd>${t('F')}</dd><dt>Esconder los mandos</dt><dd>${t('H')}</dd><dt>Cambiar de pestaña en un menú</dt><dd>${t('↑', '↓')}</dd><dt>Soltar la herramienta o menú</dt><dd>${t('Esc')}</dd></dl><h3>Con los dedos</h3><dl><dt>Mover o dibujar</dt><dd>Un dedo</dd><dt>Acercar y girar</dt><dd>Dos dedos</dd></dl></div>`;

export const pantalla = () => marco('Pantalla completa', `<div class="cuerpo ayuda"><p>Este navegador no da permiso para ocupar toda la pantalla. Se arregla así:</p><ol><li><b>Pulsa ${t('F11')}.</b> Desaparecen las barras del navegador. Con la misma tecla se vuelve.</li><li><b>Pliega la barra de encima del juego</b> con su flechita, si la ves.</li><li><b>Pulsa ${t('H')} para esconder los mandos</b> y ver solo la ciudad.</li></ol><p class="nota">Si faltan mandos por el tamaño, cámbialo en Opciones, Gráficos.</p></div>`, 'estrecha');

export const ayuda = () => marco('Cómo se juega', `<div class="cuerpo ayuda"><ol>
  <li><b>Abre calles.</b> El agua y la luz van por debajo. Los caminos de tierra no llevan nada.</li>
  <li><b>Pon luz y agua.</b> Una fábrica de luz y un pozo bastan al principio. Empiezas con 120 toneladas de carbón; después hay que comprarlo.</li>
  <li><b>Pinta el suelo.</b> Casas, comercios, industria o huerta. Se levantan solos cuando hacen falta.</li>
  <li><b>Toca cualquier edificio.</b> Te dice quién vive, qué hace y qué le falta.</li>
  <li><b>Consigue logros.</b> Desbloquean edificios, secciones y dinero.</li>
  <li><b>Gasta puntos en Avance.</b> La historia solo corre cuando tú la mueves.</li>
  <li><b>Vigila a Madrid.</b> Si se harta de ti, te quita la Zona.</li></ol>${CONTROLES}</div>`);

export const creditos = () => marco('Créditos', `<div class="cuerpo"><p>Mapa: © OpenStreetMap contributors, a través de Overture Maps.</p><p>Naves industriales: Kenney. Aviones y barcos: OpenGameArt. Todos de dominio público. Programa de dibujo en 3D: Three.js.</p><p>Letras: Alegreya Sans, de Juan Pablo del Peral, y Barlow, de Jeremy Tribby.</p><p>El resto está hecho para este juego: edificios, árboles, monumentos, iconos, sonidos y textos.</p><p><b>Los ministros son inventados.</b> Sus caras son fotos de archivo de personas que no tienen nada que ver con ellos. Los políticos de Madrid sí son los de verdad.</p><details><summary>Autores y licencias de las fotos</summary>${FOTOS_CREDITO}</details><p class="nota">Esto es una realidad alternativa. Dentro del juego, cada suceso dice si pasó de verdad, si está basado en la historia o si es inventado.</p></div>`);

/** Todas las ciudades guardadas, aquí o en la cuenta. */
export const ciudades = (l, actual, ahora) => marco('Mis ciudades', `<div class="cuerpo"><div class="lista-elige">${l.map((f) => `<button data-a="ciudad" data-v="${esc(f.k ?? f.id)}"><b>${esc(f.r?.fecha ?? 'Sin fecha')}, ${num(f.r?.pob ?? 0)} vecinos</b><small>${f.id === actual ? 'Es la de ahora' : `Jugada ${hace(ahora - f.t)}`}${f.sitio === 'cuenta' ? ', en otro aparato' : ''}</small></button>`).join('')}</div></div>`, 'estrecha');
export const duda = (d) => marco(d.titulo, `<div class="cuerpo lista"><p>${esc(d.texto)}</p>${d.op.map(([v, t], i) => `<button data-a="decide" data-v="${v}" class="${i ? '' : 'fuerte'}">${t}</button>`).join('')}</div>`, 'estrecha');
