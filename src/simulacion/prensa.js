// «La Voz de la Zona»: el periódico cuenta lo que haces y lo que pasa. Todo lo que sale aquí es inventado.
import { DIVISIONES } from './pulso.js';
import { MAGNATES, marca, abiertos } from './magnates.js';
import { suerte } from './reparto.js';
import { moscardon } from './satira.js';
import { encuesta, TEMAS } from './opinion.js';

export const SECCION = { empresa: 'Empresas', politica: 'Política', ciudad: 'Ciudad', gente: 'Gente' };
/** Guarda una noticia. «peso»: de 1 a 9, cuánto manda en portada. «clave» evita repetir lo mismo en unos meses. */
export function noticia(P, titular, texto, seccion = 'ciudad', peso = 3, clave = '', espera = 8) {
  if (clave && P.prensa.some((n) => n.clave === clave && P.luna() - n.luna < espera)) return;
  P.prensa.unshift({ mes: P.mes(), luna: P.luna(), titular, texto, seccion, peso, ...(clave ? { clave } : {}) }); P.prensa.length = Math.min(60, P.prensa.length);
}

// ---- quién hace el periódico: cada partida tiene su dueño, su director y sus manías ----
const x = (P, n) => Math.round((n * (1 + P.pob / 8000)) / 10) * 10;
export const DUENOS = {
  empresa: { nombre: 'un grupo de empresarios', grupo: 'empresa', quiere: 'impuestos bajos y suelo' },
  comercio: { nombre: 'la asociación de comerciantes', grupo: 'comercio', quiere: 'calles con gente y pocos supermercados' },
  huerta: { nombre: 'una familia de la huerta', grupo: 'huerta', quiere: 'campos, agua y que nadie toque la acequia' },
  vecinos: { nombre: 'una cooperativa de periodistas', grupo: 'vecinos', quiere: 'barrios con servicios y cuentas claras' },
  tuyo: { nombre: 'el Ayuntamiento, por medio de un primo', grupo: null, quiere: 'lo que quieras tú' },
};
const DIRECCION = [['Leocadia Roig', 'a', 'No soporta los signos de exclamación.'], ['Fulgencio Pla', 'o', 'Cree que todo se explica por el tranvía.'], ['Amalia Ferrándiz', 'a', 'Tacha los adjetivos con un cuchillo de queso.'], ['Eladio Montagut', 'o', 'Publica el horóscopo de los concejales.'], ['Herminia Soriano', 'a', 'Llama a las fuentes a las cinco de la mañana.'], ['Casimiro Albiol', 'o', 'Fue corresponsal en una guerra que no recuerda.'], ['Benita Llorens', 'a', 'Corrige las cartas de los lectores y se las devuelve.'], ['Ausiàs Tormo', 'o', 'Pone fotos de su perro cuando falta una.']];
const LEMAS = ['Fundado cuando había sitio', 'Decano de la prensa de esta calle', 'Todo lo que se sabe y parte de lo que no', 'Sale casi todos los días', 'Leído hasta por quien no lo compra'];
export function nuevoPeriodico(P) {
  const k = ['empresa', 'comercio', 'huerta', 'vecinos'], de = P.cuna ? k[Math.floor(suerte(P, 'dueño') * 4)] : 'comercio';
  return { de, linea: 0, dir: Math.floor(suerte(P, 'dirección') * DIRECCION.length), lema: Math.floor(suerte(P, 'lema') * LEMAS.length), venta: 0 };
}
export const dirige = (P) => DIRECCION[P.cabecera.dir % DIRECCION.length];
export const lema = (P) => LEMAS[P.cabecera.lema % LEMAS.length];
/** De −50 (te tiene manía) a 50 (te hace la ola). Con censura no puede ir en contra. */
export const tono = (P) => { const l = P.cabecera?.linea ?? 0; return P.regimen() === 'tecnocracia' && !P.leyes.prensa ? Math.max(6, l) : l; };
const TONO = (P) => { const t = tono(P); return t > 14 ? 0 : t < -14 ? 2 : 1; };
export const comoTrata = (P) => ['Te trata bien', 'Va a lo suyo', 'Te tiene ganas'][TONO(P)];
/** El dueño manda: si a los suyos les va bien contigo, los titulares sonríen. */
export function cerrarPeriodico(P) {
  const C = P.cabecera, D = DUENOS[C.de], meta = D.grupo ? (P.grupos[D.grupo] - 52) * 1.9 - P.corrupcion * (C.de === 'vecinos' ? 0.9 : 0.4) : 38 - P.corrupcion * 0.2;
  const antes = TONO(P); C.linea = Math.max(-50, Math.min(50, C.linea + (meta - C.linea) * 0.05)); const ahora = TONO(P);
  if (ahora !== antes && P.pob > 300 && P.luna() - (C.giro ?? -99) > 18) { C.giro = P.luna(); noticia(P, ['Nos hemos equivocado con el cuñado', 'Este periódico no se casa con nadie', 'Hasta aquí hemos llegado'][ahora], [`El editorial de hoy pide «reconocer lo que se hace bien». Lo firma ${dirige(P)[0]}, que ha tardado cuatro días en escribirlo.`, 'La redacción ha votado. Ha ganado el «depende».', `El periódico es de ${D.nombre} y quiere ${D.quiere}. Desde hoy tus fotos salen con los ojos cerrados.`][ahora], 'politica', 6, 'giro', 18); }
}
const vender = (de, linea) => ({ cabecera: [de, linea] });
export const VENTA = [
  { id: 'periodico_venta', de: 'orden', tipo: 'inventado', peso: 2.2, titulo: 'Se vende el periódico', cuando: (P) => P.pob > 2500 && P.luna() - P.cabecera.venta > 132 && P.luna() > 100, con: (P) => ({ texto: `La Voz de la Zona pierde dinero y su dueño, ${DUENOS[P.cabecera.de].nombre}, la vende con las máquinas, la deuda y ${dirige(P)[0]} dentro. Quien la compre decidirá qué es noticia.`, op: [
    { t: 'Que la compren los periodistas', e: { ...vender('vecinos', 0), vecinos: 4 }, ojo: 'Contarán lo bueno y lo malo' }, { t: 'Que la compren los empresarios', e: { ...vender('empresa', 10), empresa: 8, vecinos: -2 }, ojo: 'Te tratarán según los impuestos' }, { t: `Comprarla tú, por medio de un primo (${x(P, 900)})`, e: { ...vender('tuyo', 34), dinero: -x(P, 900), corrupcion: 11 }, ojo: 'Siempre hablará bien, y un día se sabrá' }] }) },
  { id: 'periodico_primo', de: 'orden', tipo: 'inventado', peso: 7, titulo: '¿De quién es el periódico?', cuando: (P) => P.cabecera.de === 'tuyo' && P.luna() - P.cabecera.venta > 50 && P.leyes.prensa > 0, con: (P) => ({ texto: `Una revista de fuera publica quién es el dueño de La Voz de la Zona. Sale tu primo, en la foto, leyéndola del revés. ${dirige(P)[0]} ha dejado la dirección con una nota de dos palabras.`, op: [
    { t: 'Regalarla a los periodistas', e: { ...vender('vecinos', -12), vecinos: 5, corrupcion: -9 } }, { t: 'Decir que tu primo lee así', e: { vecinos: -9, corrupcion: 5, influencia: -8 } }] }) },
];
/** Cómo cuenta el periódico lo que decides: igual que te mira. */
const REACCIONES = [
  ['Una decisión valiente, según todos los consultados, que eran dos.', 'La medida se ha recibido con alivio y una tarta.', 'Hasta la oposición ha asentido, aunque dice que era un tic.', 'Un aplauso ha recorrido el mercado. Ha durado un puesto y medio.', 'Los expertos la califican de «lógica», que es mucho decir en ellos.'],
  ['En el mercado hay división de opiniones y de puestos.', 'La oposición lo ve mal, sin haberlo mirado.', 'Los vecinos esperan a ver la factura.', 'En los bares ya hay expertos.', 'Madrid no comenta. Eso también es un comentario.', 'Unos aplauden y otros toman nota.'],
  ['Lo ha decidido solo, en cinco minutos, y se nota en los dos sitios.', 'Preguntado por el coste, ha mirado por la ventana.', 'Nadie en el Ayuntamiento ha sabido explicarla sin reírse.', 'Este periódico pidió los papeles. Le han dado una servilleta.', 'La idea ya se probó en otra ciudad, que ahora es un solar.'],
];
export const reaccion = (P, i) => { const l = REACCIONES[TONO(P)]; return l[(P.luna() + i) % l.length]; };

const N = (v) => Math.round(v).toLocaleString('es', { useGrouping: 'always' });
// cuando no hay noticia gorda, el titular sale de cómo está la ciudad
const ESTADO = [
  [(P) => P.dinero < 0, 'La caja, vacía; la silla, ocupada', (P) => 'El Ayuntamiento debe dinero y el cuñado asegura que es una sensación.', ['La caja descansa', 'Está vacía, pero ordenada. El alcalde asegura que lo mejor está por cobrar.'], ['No queda ni para la tinta del recibo', 'El Ayuntamiento debe dinero hasta al que arregla la caja fuerte.']],
  [(P) => P.trafico.atasco > 0.3, 'Se llega antes andando', (P) => `Los atascos ya se comen el ${N(P.trafico.atasco * 100)} % del viaje. Un vecino ha empezado a recibir el correo en el coche.`, ['Una ciudad que invita a pararse', 'Los conductores disfrutan de más tiempo que nunca para mirar los escaparates.'], ['Dos horas para cruzar una calle', 'Un parto, una mudanza y media carrera de Derecho, todo en el mismo atasco.']],
  [(P) => P.paro > 12, 'Más manos que trabajo', (P) => `El paro llega al ${N(P.paro)} %. En las obras hay más gente mirando que nunca, y ahora también es joven.`, ['Más tiempo para la familia', 'Miles de vecinos disponen de las mañanas libres. Se estudia cómo pagarlas.'], ['La cola del paro da la vuelta a la manzana', 'Y en la otra punta se encuentra con la cola del pan.']],
  [(P) => P.vida.ahogo > 22, 'Fin de mes empieza el día doce', (P) => `Uno de cada ${Math.max(2, Math.round(100 / P.vida.ahogo))} hogares no llega. Los tenderos han comprado libretas nuevas para apuntar.`, ['El ahorro se impone', 'Las familias descubren las lentejas, la sombra y pasear sin comprar.'], ['Se cena mirando el escaparate', 'Cada vez más familias hacen la compra con los ojos.']],
  [(P) => P.orden.crimen > 45, 'Se ruega no dejar la bicicleta', (P) => 'Suben los robos. Ayer se llevaron el buzón de sugerencias, con las sugerencias dentro.', ['Los objetos cambian de sitio', 'El Ayuntamiento prefiere hablar de «circulación espontánea de bienes».'], ['Roban hasta la comisaría', 'Se han llevado la puerta. Se sospecha de alguien fuerte.']],
  [(P) => P.demanda.vivienda > 60, 'Se busca techo', (P) => 'Hay más familias que pisos. Una pareja ha visitado un trastero y ha pedido tiempo para pensarlo.', ['Todos quieren vivir aquí', 'Es la prueba del éxito, dice el alcalde. La gente lo oye desde el rellano.'], ['Se alquila armario con vistas', 'Hay cuatro parejas en lista de espera. Una lleva las cortinas.']],
  [(P) => P.lucha.malestar > 55, 'La calle está que arde', (P) => 'Asambleas en los talleres y corrillos en las esquinas. En el Ayuntamiento han cerrado las persianas.', ['Ambiente animado en las calles', 'Miles de personas salen a pasear a la vez, con pancartas y en la misma dirección.'], ['El Ayuntamiento, rodeado de razones', 'La protesta es tan larga que la cabeza se ha encontrado con la cola.']],
  [(P) => P.grupos.vecinos > 68, 'Aquí se vive bien, y nadie sabe por qué', (P) => 'Los vecinos están contentos. Una comisión estudia quién ha tenido la culpa.', ['Se vive bien, y sabemos por quién', 'Los vecinos paran al alcalde por la calle. Para darle la mano, esta vez.'], ['Se vive bien, a pesar de todo', 'La gente está contenta. No conviene que nadie se cuelgue la medalla.']],
  [(P) => P.paro < 3, 'Faltan manos en todas partes', (P) => 'Hay tanto trabajo que un taller ha contratado al inspector que venía a cerrarlo.', ['Trabajo para todos y para sus cuñados', 'Los carteles de «se necesita» han agotado la cartulina.'], ['Nadie coge el teléfono: están trabajando', 'Hay tanta prisa que se han olvidado de subir los sueldos.']],
  [() => true, 'Un día normal, según fuentes normales', (P) => `La ciudad tiene ${N(P.pob)} vecinos y todos opinan. Seguiremos informando.`, ['Todo en orden', 'La ciudad funciona. El alcalde ha dado un paseo y no ha tenido que correr.'], ['Otro día igual, y ya van unos cuantos', 'Se esperaba una idea del Ayuntamiento. Sigue esperándose.']],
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
  [(P) => P.crecida === null && P.anyo() > 1970 && P.sedes.politecnica > 0, 'Mi hija estudia en la Politécnica y ha desmontado la lavadora. Ahora lava y da la hora.', 'Un padre orgulloso'],
  [(P) => (P.tendido?.postes ? Object.keys(P.tendido.postes).length : 0) > 0, 'Han puesto un poste de la luz delante de mi ventana. Ya le he dado los buenos días.', 'Una vecina educada'],
  [(P) => P.anyo() >= 2010, 'Trabajo en casa desde hace un año. Mi jefe es el gato.', 'Un teletrabajador'],
  [(P) => P.anyo() >= 2012, 'Me han subido el alquiler para hacerlo «más auténtico». Lo auténtico era yo.', 'La del segundo'],
  [(P) => P.cuenta.campos > 60, 'Llevo cincuenta años saliendo en las fotos de «la huerta típica». Nadie me ha mandado ninguna.', 'Un llaurador'],
  [(P) => P.trafico.andando > 1500, 'Voy andando a todas partes. He conocido a mi vecino. No era necesario.', 'Un caminante'],
  [(P) => P.sedes.parque > 2, 'En el banco del parque cabemos cinco si nadie respira. Pedimos otro banco, o menos aire.', 'La tertulia de las seis'],
  [(P) => P.hechos.includes('viajeros') || P.lineas.length > 2, 'He perdido un paraguas en cada línea. Si me lo devuelven todo, monto una tienda.', 'Un despistado'],
  [() => true, 'He leído tres veces su editorial y sigo sin saber si estoy de acuerdo. Lo recorto por si acaso.', 'Un suscriptor'],
  [() => true, 'Se me ha escapado el canario. Contesta por Paquito y por casi cualquier otra cosa.', 'Se gratificará'],
  [() => true, 'Propongo que las reuniones de vecinos se hagan de pie.', 'Presidenta por sorteo'],
];

/** El número de este mes: portada, noticias por secciones, cartas, cifras y un anuncio. */
export function numero(P) {
  const ahora = P.luna(), vivas = P.prensa.filter((n) => ahora - n.luna < 14), nota = (n) => n.peso * 3 - (ahora - n.luna), mejor = [...vivas].sort((a, b) => nota(b) - nota(a)), gorda = mejor[0] && nota(mejor[0]) > 4 ? mejor[0] : null;
  const [, t, cuerpo, bien, mal] = ESTADO.find(([si]) => si(P)), [t2, x2] = [bien, [t, cuerpo(P)], mal][TONO(P)], portada = gorda ?? { titular: t2, texto: x2, seccion: 'ciudad' }, otras = P.prensa.filter((n) => n !== gorda).slice(0, 7);
  const cartas = CARTAS_DIRECTOR.filter(([si]) => si(P)), [, carta, firma] = cartas[Math.floor(suerte(P, `carta-${ahora}`) * cartas.length)], casas = Object.keys(MAGNATES).filter((k) => abiertos(P, k)), k = casas[ahora % Math.max(1, casas.length)], C = P.pulso.club;
  const h = P.historia, antes = h[h.length - 13] ?? h[0];
  const [tema, cuanto] = encuesta(P)[0] ?? [];
  return { moscardon: moscardon(P), portada, otras, tono: comoTrata(P), dirige: dirige(P), lema: lema(P), dueno: DUENOS[P.cabecera.de].nombre, pregunta: cuanto > 18 ? encuesta(P).slice(0, 3).filter(([, v]) => v > 10).map(([k, v]) => [TEMAS[k].nombre, Math.round(v)]) : null, carta, firma, clima: CLIMA[P.mes() % 12], anuncio: k ? { nombre: marca(P, k), lema: MAGNATES[k].lema, color: MAGNATES[k].color } : null, club: C ? `La Unió Esportiva Patraix, ${C.puesto}.ª en ${DIVISIONES[C.div]}.` : 'El equipo del barrio busca portero. Y balón.',
    comenta: P.gente.radio.slice(0, 4).map((r) => r.texto), cifras: [['Vecinos', N(P.pob), antes ? P.pob - antes[1] : 0, 1], ['Paro', `${N(P.paro)} %`, antes ? P.paro - antes[5] : 0, -1], ['Viaje perdido en atascos', `${N(P.trafico.atasco * 100)} %`, 0, 0], ['Apoyo al alcalde', `${N(P.confianza())} %`, antes ? P.confianza() - antes[4] : 0, 1]] };
}
