// «La Voz de la Zona»: el periódico cuenta lo que haces y lo que pasa. Todo lo que sale aquí es inventado.
import { DIVISIONES } from './pulso.js';
import { MAGNATES, marca, abiertos } from './magnates.js';

export const SECCION = { empresa: 'Empresas', politica: 'Política', ciudad: 'Ciudad', gente: 'Gente' };
/** Guarda una noticia. «peso»: de 1 a 9, cuánto manda en portada. «clave» evita repetir lo mismo en unos meses. */
export function noticia(P, titular, texto, seccion = 'ciudad', peso = 3, clave = '', espera = 8) {
  if (clave && P.prensa.some((n) => n.clave === clave && P.luna() - n.luna < espera)) return;
  P.prensa.unshift({ mes: P.mes(), luna: P.luna(), titular, texto, seccion, peso, ...(clave ? { clave } : {}) }); P.prensa.length = Math.min(60, P.prensa.length);
}

const N = (v) => Math.round(v).toLocaleString('es', { useGrouping: 'always' });
// cuando no hay noticia gorda, el titular sale de cómo está la ciudad
const ESTADO = [
  [(P) => P.dinero < 0, 'La caja, vacía; la silla, ocupada', (P) => 'El Ayuntamiento debe dinero y el cuñado asegura que es una sensación.'],
  [(P) => P.trafico.atasco > 0.3, 'Se llega antes andando', (P) => `Los atascos ya se comen el ${N(P.trafico.atasco * 100)} % del viaje. Un vecino ha empezado a recibir el correo en el coche.`],
  [(P) => P.paro > 12, 'Más manos que trabajo', (P) => `El paro llega al ${N(P.paro)} %. En las obras hay más gente mirando que nunca, y ahora también es joven.`],
  [(P) => P.vida.ahogo > 22, 'Fin de mes empieza el día doce', (P) => `Uno de cada ${Math.max(2, Math.round(100 / P.vida.ahogo))} hogares no llega. Los tenderos han comprado libretas nuevas para apuntar.`],
  [(P) => P.orden.crimen > 45, 'Se ruega no dejar la bicicleta', (P) => 'Suben los robos. Ayer se llevaron el buzón de sugerencias, con las sugerencias dentro.'],
  [(P) => P.demanda.vivienda > 60, 'Se busca techo', (P) => 'Hay más familias que pisos. Una pareja ha visitado un trastero y ha pedido tiempo para pensarlo.'],
  [(P) => P.lucha.malestar > 55, 'La calle está que arde', (P) => 'Asambleas en los talleres y corrillos en las esquinas. En el Ayuntamiento han cerrado las persianas.'],
  [(P) => P.grupos.vecinos > 68, 'Aquí se vive bien, y nadie sabe por qué', (P) => 'Los vecinos están contentos. Una comisión estudia quién ha tenido la culpa.'],
  [(P) => P.paro < 3, 'Faltan manos en todas partes', (P) => 'Hay tanto trabajo que un taller ha contratado al inspector que venía a cerrarlo.'],
  [() => true, 'Un día normal, según fuentes normales', (P) => `La ciudad tiene ${N(P.pob)} vecinos y todos opinan. Seguiremos informando.`],
];
const CLIMA = ['Frío seco. Se ven aldeanos con dos jerséis.', 'Viento. Se ha visto pasar una mesa.', 'Sol y pólvora.', 'Azahar en el aire. Alergia en el resto.', 'Buen tiempo. Sospechosamente bueno.', 'Calor. Se recomienda sombra y paciencia.', 'Poniente. Cierren todo.', 'Bochorno. Se suda hasta sentado.', 'Primeras nubes serias.', 'Riesgo de gota fría. Miren el barranco.', 'Fresco por la mañana, manga corta al mediodía.', 'Frío para lo que es esto.'];
const CARTAS_DIRECTOR = [
  [(P) => P.leyes.cuidado === 2, 'Desde que hay macetas en mi calle me regañan por fumar cerca de un geranio.', 'Un fumador'],
  [(P) => P.leyes.pensiones > 0, 'He cobrado la paga extra. Mi nieto también se ha enterado.', 'Remedios, 74 años'],
  [(P) => P.leyes.empresas > 0, 'Tengo una mercería de cuatro metros. ¿A partir de cuántos se considera gran empresa?', 'Una mercera'],
  [(P) => P.impuestos.vivienda > 11, 'Pago tantos impuestos por mi casa que he pensado en pedirle al Ayuntamiento que friegue.', 'Un propietario'],
  [(P) => P.lineas.length > 0, 'Felicito al conductor del autobús, que me esperó. A los demás pasajeros, no.', 'Una puntual'],
  [(P) => P.trafico.atasco > 0.2, 'Mi marido salió a aparcar el martes. Si lo ven, que suba pan.', 'Una esposa'],
  [(P) => P.anyo() < 1977, 'Escribo para opinar. Firmo con el nombre de mi cuñado.', 'El cuñado de otro'],
  [() => true, 'El ruido de las obras no me deja oír el ruido de las otras obras.', 'Un jubilado contento'],
  [() => true, 'Propongo que las reuniones de vecinos se hagan de pie.', 'Presidenta por sorteo'],
];

/** El número de este mes: portada, noticias por secciones, cartas, cifras y un anuncio. */
export function numero(P) {
  const ahora = P.luna(), vivas = P.prensa.filter((n) => ahora - n.luna < 14), nota = (n) => n.peso * 3 - (ahora - n.luna), mejor = [...vivas].sort((a, b) => nota(b) - nota(a)), gorda = mejor[0] && nota(mejor[0]) > 4 ? mejor[0] : null;
  const [, t, x] = ESTADO.find(([si]) => si(P)), portada = gorda ?? { titular: t, texto: x(P), seccion: 'ciudad' }, otras = P.prensa.filter((n) => n !== gorda).slice(0, 7);
  const cartas = CARTAS_DIRECTOR.filter(([si]) => si(P)), [, carta, firma] = cartas[ahora % cartas.length], casas = Object.keys(MAGNATES).filter((k) => abiertos(P, k)), k = casas[ahora % Math.max(1, casas.length)], C = P.pulso.club;
  const h = P.historia, antes = h[h.length - 13] ?? h[0];
  return { portada, otras, carta, firma, clima: CLIMA[ahora % 12], anuncio: k ? { nombre: marca(P, k), lema: MAGNATES[k].lema, color: MAGNATES[k].color } : null, club: C ? `La Unió Esportiva Patraix, ${C.puesto}.ª en ${DIVISIONES[C.div]}.` : 'El equipo del barrio busca portero. Y balón.',
    comenta: P.gente.radio.slice(0, 4).map((r) => r.texto), cifras: [['Vecinos', N(P.pob), antes ? P.pob - antes[1] : 0, 1], ['Paro', `${N(P.paro)} %`, antes ? P.paro - antes[5] : 0, -1], ['Viaje perdido en atascos', `${N(P.trafico.atasco * 100)} %`, 0, 0], ['Apoyo al alcalde', `${N(P.confianza())} %`, antes ? P.confianza() - antes[4] : 0, 1]] };
}
